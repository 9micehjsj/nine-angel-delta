const express = require("express");
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const app = express();
app.use(express.json());

app.use((req, res, next) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, x-admin-key");
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  if (req.method === "OPTIONS") return res.sendStatus(200);
  next();
});

const PORT = process.env.PORT || 3000;
const DELTAMINE_TOKEN = (process.env.DELTAMINE_TOKEN || "").trim();
const TARGET_ACCOUNT_IDS = [11105, 10879];

const ZONE_PRICES = {
  MAIN_HALL: 16,
  SIDE_LEFT: 24,
  SIDE_RIGHT: 24,
  VIP: 32
};

const ADMIN_SECRET = (process.env.ADMIN_SECRET || "").trim();
const DISCORD_WEBHOOK_URL = (process.env.DISCORD_WEBHOOK_URL || "").trim();

const EPHEMERAL_HMAC_SECRET = crypto.randomBytes(32).toString("hex");
const ORDER_HMAC_SECRET = (process.env.ORDER_HMAC_SECRET || "").trim()
  || (ADMIN_SECRET
    ? crypto.createHmac("sha256", ADMIN_SECRET).update("viperr-order-sig-v1").digest("hex")
    : EPHEMERAL_HMAC_SECRET);

const UPSTASH_REDIS_REST_URL = (process.env.UPSTASH_REDIS_REST_URL || "").trim().replace(/\/+$/, "");
const UPSTASH_REDIS_REST_TOKEN = (process.env.UPSTASH_REDIS_REST_TOKEN || "").trim();
const HAS_UPSTASH_CONFIG = Boolean(UPSTASH_REDIS_REST_URL && UPSTASH_REDIS_REST_TOKEN);

const DATA_DIR_RAW = (process.env.DATA_DIR || "").trim();
const HAS_DATA_DIR = Boolean(DATA_DIR_RAW);
const STORAGE_DIR = HAS_DATA_DIR ? path.resolve(DATA_DIR_RAW) : __dirname;

const SERVER_BOOT_TIME = Date.now();
const ORDER_LIFETIME_MS = 20 * 60 * 1000;
const USED_TX_FILE = path.join(STORAGE_DIR, "used_tx.json");
const TICKETS_FILE = path.join(STORAGE_DIR, "tickets.json");

let upstashReady = false;
let hasPersistentStorage = HAS_DATA_DIR;
let usedTxIds = new Set();
let soldTickets = [];

async function upstashCommand(cmdArgs) {
  const res = await fetch(UPSTASH_REDIS_REST_URL, {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${UPSTASH_REDIS_REST_TOKEN}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify(cmdArgs)
  });
  if (!res.ok) {
    throw new Error(`Upstash HTTP ${res.status}`);
  }
  const data = await res.json();
  if (data && data.error) {
    throw new Error(data.error);
  }
  return data ? data.result : null;
}

function ensureStorageDir() {
  try {
    if (!fs.existsSync(STORAGE_DIR)) {
      fs.mkdirSync(STORAGE_DIR, { recursive: true });
    }
  } catch (err) {
    console.error("[Storage] Не удалось создать DATA_DIR:", err.message);
  }
}

async function initStorage() {
  if (HAS_UPSTASH_CONFIG) {
    try {
      const [txMembers, rawTickets] = await Promise.all([
        upstashCommand(["SMEMBERS", "viperr:used_tx"]),
        upstashCommand(["LRANGE", "viperr:tickets", "0", "-1"])
      ]);

      if (Array.isArray(txMembers)) {
        usedTxIds = new Set(txMembers.map(String));
      }
      if (Array.isArray(rawTickets)) {
        soldTickets = rawTickets
          .map(item => {
            try { return typeof item === "string" ? JSON.parse(item) : item; }
            catch { return null; }
          })
          .filter(Boolean);
      }

      upstashReady = true;
      hasPersistentStorage = true;
      console.log(`[Storage] Upstash Redis подключён (tx: ${usedTxIds.size}, tickets: ${soldTickets.length})`);
      return;
    } catch (err) {
      console.error("[Storage] Ошибка инициализации Upstash Redis:", err.message);
      upstashReady = false;
    }
  }

  ensureStorageDir();
  if (fs.existsSync(USED_TX_FILE)) {
    try {
      const parsed = JSON.parse(fs.readFileSync(USED_TX_FILE, "utf8"));
      if (Array.isArray(parsed)) usedTxIds = new Set(parsed.map(String));
    } catch {}
  }
  if (fs.existsSync(TICKETS_FILE)) {
    try {
      const parsed = JSON.parse(fs.readFileSync(TICKETS_FILE, "utf8"));
      if (Array.isArray(parsed)) soldTickets = parsed;
    } catch {}
  }

  hasPersistentStorage = HAS_DATA_DIR;
  console.log(
    `[Storage] Режим ${HAS_DATA_DIR ? `DATA_DIR (${STORAGE_DIR})` : "локальные файлы (ephemeral)"} (tx: ${usedTxIds.size}, tickets: ${soldTickets.length})`
  );
}

async function claimTxId(txId) {
  if (usedTxIds.has(txId)) return false;

  if (upstashReady) {
    try {
      const added = await upstashCommand(["SADD", "viperr:used_tx", txId]);
      if (Number(added) !== 1) {
        usedTxIds.add(txId);
        return false;
      }
      usedTxIds.add(txId);
      return true;
    } catch (err) {
      console.error("[Storage] Ошибка записи SADD в Upstash:", err.message);
    }
  }

  usedTxIds.add(txId);
  try {
    ensureStorageDir();
    fs.writeFileSync(USED_TX_FILE, JSON.stringify([...usedTxIds], null, 2));
  } catch (err) {
    console.error("[Storage] Ошибка записи used_tx.json:", err.message);
  }
  return true;
}

async function saveSoldTicket(ticket) {
  soldTickets.push(ticket);

  if (upstashReady) {
    try {
      await upstashCommand(["RPUSH", "viperr:tickets", JSON.stringify(ticket)]);
      return;
    } catch (err) {
      console.error("[Storage] Ошибка записи RPUSH в Upstash:", err.message);
    }
  }

  try {
    ensureStorageDir();
    fs.writeFileSync(TICKETS_FILE, JSON.stringify(soldTickets, null, 2));
  } catch (err) {
    console.error("[Storage] Ошибка записи tickets.json:", err.message);
  }
}

function safeSecretEqual(input, expected) {
  if (typeof input !== "string" || typeof expected !== "string" || !expected) return false;
  const a = crypto.createHash("sha256").update(input).digest();
  const b = crypto.createHash("sha256").update(expected).digest();
  return crypto.timingSafeEqual(a, b);
}

function signOrder({ id, tag, zone, createdAt }) {
  const payload = `${id}|${tag}|${zone}|${createdAt}`;
  return crypto.createHmac("sha256", ORDER_HMAC_SECRET).update(payload).digest("hex");
}

function verifyOrderSig({ id, tag, zone, createdAt }, signature) {
  if (typeof signature !== "string" || !/^[a-f0-9]{64}$/i.test(signature)) return false;
  const expected = signOrder({ id, tag, zone, createdAt });
  const a = Buffer.from(signature.toLowerCase(), "hex");
  const b = Buffer.from(expected.toLowerCase(), "hex");
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

function commentHasExactTag(comment, tag) {
  if (typeof comment !== "string" || typeof tag !== "string") return false;
  if (!/^VPR-\d{4}$/.test(tag)) return false;
  const escaped = tag.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const re = new RegExp(`(?:^|[^A-Z0-9])${escaped}(?=$|[^A-Z0-9])`, "i");
  return re.test(comment.trim());
}

const orders = new Map();
const orderLocks = new Map();
let cachedAccounts = [];
let lastFetchTime = 0;
let fetchInProgress = null;

async function fetchDeltaMineAccounts() {
  if (!DELTAMINE_TOKEN) {
    console.error("[DeltaMine] Не задан DELTAMINE_TOKEN!");
    return [];
  }
  const now = Date.now();
  if (now - lastFetchTime < 3000 && cachedAccounts.length > 0) return cachedAccounts;
  if (fetchInProgress) return fetchInProgress;

  fetchInProgress = (async () => {
    try {
      const res = await fetch("https://api.delta-mine.fun/api/bank", {
        method: "GET",
        headers: {
          "Authorization": `Bearer ${DELTAMINE_TOKEN}`,
          "Accept": "application/json",
          "User-Agent": "Mozilla/5.0"
        }
      });
      if (res.status === 401 || res.status === 403) {
        console.error(`[DeltaMine] Ошибка авторизации (${res.status})! Обновите DELTAMINE_TOKEN.`);
        return cachedAccounts;
      }
      if (!res.ok) return cachedAccounts;
      const data = await res.json();
      cachedAccounts = data.accounts || [];
      lastFetchTime = Date.now();
      return cachedAccounts;
    } catch (err) {
      console.error("[DeltaMine] Ошибка сети:", err.message);
      return cachedAccounts;
    } finally {
      fetchInProgress = null;
    }
  })();

  return fetchInProgress;
}

function parseTransfer(text) {
  if (typeof text !== "string" || !text.startsWith("Перевод от ")) return null;
  const rest = text.slice("Перевод от ".length);
  const [senderRaw, ...commentParts] = rest.split(" · ");
  return { sender: senderRaw.trim(), comment: commentParts.join(" · ").trim() };
}

function generateTicketCode() {
  const part = () => crypto.randomBytes(2).toString("hex").toUpperCase();
  return `RR-${part()}-${part()}`;
}

async function notifyDiscord(ticket) {
  if (!DISCORD_WEBHOOK_URL) return;
  try {
    await fetch(DISCORD_WEBHOOK_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        content: `🎟 **Новый билет оплачен!**\nИгрок: \`${ticket.nick}\`\nЗона: \`${ticket.zone}\` (${ticket.amount} АР)\nКод прохода: \`${ticket.code}\``
      })
    });
  } catch (e) {
    console.error("Ошибка Discord webhook:", e.message);
  }
}

async function checkOrderPaymentUnlocked(order, enteredNick) {
  const cleanNick = (enteredNick || order.nick || "").trim();
  if (!cleanNick) return { paid: false };

  if (order.status === "PAID") {
    if (order.nick && order.nick.toLowerCase() !== cleanNick.toLowerCase()) {
      return { paid: false, error: "Этот заказ уже оплачен для другого ника. Оформите новый заказ." };
    }
    return { paid: true, code: order.ticketCode, paidAmount: order.paidAmount || order.amount };
  }

  order.nick = cleanNick;

  const requiredAmount = Number(order.amount);
  if (!Number.isFinite(requiredAmount) || requiredAmount <= 0) return { paid: false };

  const accounts = await fetchDeltaMineAccounts();
  const targetAccounts = accounts.filter(acc => TARGET_ACCOUNT_IDS.includes(acc.id));
  let insufficientInfo = null;

  for (const account of targetAccounts) {
    const history = [...(account.history || [])].sort((a, b) => a.time - b.time);
    for (const tx of history) {
      const txAmount = Number(tx.delta);
      if (!Number.isFinite(txAmount) || txAmount <= 0) continue;

      const parsed = parseTransfer(tx.text);
      if (!parsed) continue;

      const txId = `${account.id}_${tx.time}_${tx.delta}_${tx.after}`;
      if (usedTxIds.has(txId)) continue;

      const matchesOrderWindow = tx.time >= (order.createdAt - 10_000);
      const matchesBootWindow = hasPersistentStorage ? true : (tx.time >= (SERVER_BOOT_TIME - 10_000));
      const timeMatches = matchesOrderWindow && matchesBootWindow;
      if (!timeMatches) continue;

      const hasTagInComment = commentHasExactTag(parsed.comment, order.tag);
      const nickMatches = parsed.sender.toLowerCase() === cleanNick.toLowerCase();

      if (hasTagInComment || nickMatches) {
        if (txAmount < requiredAmount) {
          insufficientInfo = { received: txAmount, required: requiredAmount };
          continue;
        }

        const claimed = await claimTxId(txId);
        if (!claimed) continue;

        const code = generateTicketCode();
        order.status = "PAID";
        order.ticketCode = code;
        order.paidAmount = txAmount;
        order.paidAt = tx.time;

        const ticketRecord = {
          code,
          nick: parsed.sender,
          enteredNick: cleanNick,
          zone: order.zone,
          amount: txAmount,
          requiredAmount,
          accountId: account.id,
          comment: parsed.comment,
          txId,
          paidAt: new Date(tx.time).toISOString()
        };
        await saveSoldTicket(ticketRecord);
        notifyDiscord(ticketRecord);
        return { paid: true, code, paidAmount: txAmount };
      }
    }
  }

  if (insufficientInfo) {
    return {
      paid: false,
      insufficient: true,
      received: insufficientInfo.received,
      required: insufficientInfo.required
    };
  }
  return { paid: false };
}

async function checkOrderPayment(order, enteredNick) {
  const prev = orderLocks.get(order.id) || Promise.resolve();
  const next = prev.then(() => checkOrderPaymentUnlocked(order, enteredNick));
  const tracked = next.catch(() => {});
  orderLocks.set(order.id, tracked);
  try {
    return await next;
  } finally {
    if (orderLocks.get(order.id) === tracked) {
      orderLocks.delete(order.id);
    }
  }
}

// Статика
app.get("/", (req, res) => {
  const file = path.join(__dirname, "index.html");
  if (fs.existsSync(file)) return res.sendFile(file);
  res.status(404).send("Файл index.html не найден");
});

app.get("/style.css", (req, res) => {
  const file = path.join(__dirname, "style.css");
  if (fs.existsSync(file)) return res.sendFile(file);
  res.sendStatus(404);
});

app.get("/app.js", (req, res) => {
  const file = path.join(__dirname, "app.js");
  if (fs.existsSync(file)) return res.sendFile(file);
  res.sendStatus(404);
});

app.get("/favicon.png", (req, res) => {
  const file = path.join(__dirname, "favicon.png");
  if (fs.existsSync(file)) return res.sendFile(file);
  res.sendStatus(404);
});

app.get("/health", (req, res) => {
  res.setHeader("Cache-Control", "no-store");
  res.json({
    ok: true,
    uptimeSec: Math.floor(process.uptime()),
    persistence: upstashReady ? "upstash" : (HAS_DATA_DIR ? "data_dir" : "ephemeral"),
    soldTickets: soldTickets.length
  });
});

// Безопасная лента последних покупателей (только ник и зона, без кодов!)
app.get("/api/public/attendees", (req, res) => {
  res.setHeader("Cache-Control", "no-store");
  const recent = soldTickets.slice(-20).reverse().map(t => ({
    nick: t.nick,
    zone: t.zone
  }));
  res.json({ attendees: recent });
});

app.post("/api/orders", (req, res) => {
  const { orderId, zone = "MAIN_HALL", nick = "" } = req.body || {};
  const amount = ZONE_PRICES[zone];
  if (!amount) return res.status(400).json({ error: "Неверная зона билета" });

  if (orderId && orders.has(orderId)) {
    const existing = orders.get(orderId);
    if (existing.status === "PENDING") {
      existing.zone = zone;
      existing.amount = amount;
      if (nick) existing.nick = String(nick).trim().slice(0, 24);
      const orderSig = signOrder(existing);
      return res.json({
        orderId: existing.id,
        tag: existing.tag,
        amount: existing.amount,
        zone: existing.zone,
        createdAt: existing.createdAt,
        orderSig
      });
    }
  }

  const newOrderId = "ORD-" + crypto.randomBytes(6).toString("hex").toUpperCase();
  const tag = "VPR-" + crypto.randomInt(1000, 10000);
  const createdAt = Date.now();
  const order = {
    id: newOrderId,
    tag,
    zone,
    amount,
    nick: String(nick).trim().slice(0, 24),
    status: "PENDING",
    createdAt,
    ticketCode: null
  };
  orders.set(newOrderId, order);

  for (const [id, o] of orders.entries()) {
    if (o.status === "PENDING" && Date.now() - o.createdAt > ORDER_LIFETIME_MS) {
      orders.delete(id);
    }
  }

  const orderSig = signOrder(order);
  res.json({
    orderId: order.id,
    tag: order.tag,
    amount: order.amount,
    zone: order.zone,
    createdAt: order.createdAt,
    orderSig
  });
});

app.post("/api/verify-ticket", async (req, res) => {
  const { orderId, nick, zone, tag, createdAt, orderSig } = req.body || {};
  const cleanNick = String(nick || "").trim();
  if (!cleanNick || cleanNick.length < 2 || cleanNick.length > 24) {
    return res.status(400).json({ paid: false, error: "Введите корректный ник" });
  }

  let order = typeof orderId === "string" && orders.has(orderId) ? orders.get(orderId) : null;

  if (!order) {
    const amount = ZONE_PRICES[zone];
    if (!amount) {
      return res.status(400).json({ paid: false, error: "Неверная зона билета" });
    }

    const parsedCreatedAt = Number(createdAt);
    const validOrderId = typeof orderId === "string" && /^ORD-[A-F0-9]{6,24}$/i.test(orderId);
    const validTag = typeof tag === "string" && /^VPR-\d{4}$/.test(tag);
    const validTime = Number.isFinite(parsedCreatedAt)
      && (Date.now() - parsedCreatedAt <= ORDER_LIFETIME_MS)
      && (parsedCreatedAt <= Date.now() + 60_000);

    if (!validOrderId || !validTag || !validTime || !verifyOrderSig({ id: orderId, tag, zone, createdAt: parsedCreatedAt }, orderSig)) {
      return res.status(400).json({
        paid: false,
        error: "Заказ не найден или подпись устарела. Откройте окно покупки заново."
      });
    }

    order = {
      id: orderId,
      tag,
      zone,
      amount,
      nick: cleanNick,
      status: "PENDING",
      createdAt: parsedCreatedAt,
      ticketCode: null
    };
    orders.set(order.id, order);
  }

  const result = await checkOrderPayment(order, cleanNick);
  res.json({ ...result, zone: order.zone, amount: order.amount });
});

app.get("/api/admin/tickets", (req, res) => {
  res.setHeader("Cache-Control", "no-store");
  if (!ADMIN_SECRET) {
    return res.status(503).json({ error: "ADMIN_SECRET не настроен на сервере" });
  }

  const providedKey = String(req.get("x-admin-key") || req.query.key || "").trim();
  if (!safeSecretEqual(providedKey, ADMIN_SECRET)) {
    return res.status(403).json({ error: "Неверный ключ" });
  }

  res.json({ totalSold: soldTickets.length, tickets: soldTickets });
});

initStorage()
  .catch(err => {
    console.error("[Storage] Ошибка старта хранилища:", err.message);
  })
  .finally(() => {
    app.listen(PORT, "0.0.0.0", () => {
      console.log(`🚀 Сервер VIPERR запущен на порту ${PORT}`);
    });
  });
