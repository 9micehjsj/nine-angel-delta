const express = require("express");
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const app = express();
app.use(express.json());

app.use((req, res, next) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  if (req.method === "OPTIONS") return res.sendStatus(200);
  next();
});

// ================= НАСТРОЙКИ =================
const PORT = process.env.PORT || 3000;
const DELTAMINE_TOKEN = (process.env.DELTAMINE_TOKEN || "").trim();
const TARGET_ACCOUNT_IDS = [11105, 10879];

const ZONE_PRICES = {
  MAIN_HALL: 16,
  SIDE_LEFT: 24,
  SIDE_RIGHT: 24,
  VIP: 32
};

const ADMIN_SECRET = (process.env.ADMIN_SECRET || "viperr-admin-9mice").trim();
const DISCORD_WEBHOOK_URL = (process.env.DISCORD_WEBHOOK_URL || "").trim();

const SERVER_BOOT_TIME = Date.now();
const ORDER_LIFETIME_MS = 20 * 60 * 1000;
const USED_TX_FILE = path.join(__dirname, "used_tx.json");
const TICKETS_FILE = path.join(__dirname, "tickets.json");

// ================= ХРАНЕНИЕ ДАННЫХ =================
let usedTxIds = new Set();
if (fs.existsSync(USED_TX_FILE)) {
  try {
    usedTxIds = new Set(JSON.parse(fs.readFileSync(USED_TX_FILE, "utf8")));
  } catch {}
}

let soldTickets = [];
if (fs.existsSync(TICKETS_FILE)) {
  try {
    soldTickets = JSON.parse(fs.readFileSync(TICKETS_FILE, "utf8"));
  } catch {}
}

function saveUsedTx(txId) {
  usedTxIds.add(txId);
  try {
    fs.writeFileSync(USED_TX_FILE, JSON.stringify([...usedTxIds], null, 2));
  } catch {}
}

function saveSoldTicket(ticket) {
  soldTickets.push(ticket);
  try {
    fs.writeFileSync(TICKETS_FILE, JSON.stringify(soldTickets, null, 2));
  } catch {}
}

const orders = new Map();

// ================= ЗАПРОСЫ К DELTAMINE =================
let cachedAccounts = [];
let lastFetchTime = 0;
let fetchInProgress = null;

async function fetchDeltaMineAccounts() {
  if (!DELTAMINE_TOKEN) {
    console.error("[DeltaMine] Не задан DELTAMINE_TOKEN!");
    return [];
  }

  const now = Date.now();
  if (now - lastFetchTime < 3000 && cachedAccounts.length > 0) {
    return cachedAccounts;
  }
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
      if (!res.ok) {
        console.error(`[DeltaMine] Ошибка ответа API: ${res.status}`);
        return cachedAccounts;
      }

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
  return {
    sender: senderRaw.trim(),
    comment: commentParts.join(" · ").trim()
  };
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

async function checkOrderPayment(order, enteredNick) {
  if (order.status === "PAID") {
    return { paid: true, code: order.ticketCode, paidAmount: order.paidAmount || order.amount };
  }

  const cleanNick = (enteredNick || order.nick || "").trim();
  if (!cleanNick) return { paid: false };
  order.nick = cleanNick;

  const requiredAmount = Number(order.amount);
  if (!Number.isFinite(requiredAmount) || requiredAmount <= 0) {
    return { paid: false };
  }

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

      const hasTagInComment = Boolean(order.tag && parsed.comment.toUpperCase().includes(order.tag));
      const nickMatches = parsed.sender.toLowerCase() === cleanNick.toLowerCase();

      // Допуск только 10 сек (на разницу часов), плюс без тега перевод обязан быть сделан ПОСЛЕ запуска сервера
      const timeMatches =
        tx.time >= (order.createdAt - 10_000) &&
        tx.time >= (SERVER_BOOT_TIME - 10_000);

      if (hasTagInComment || (nickMatches && timeMatches)) {
        // ЖЁСТКАЯ ПРОВЕРКА СУММЫ
        if (txAmount < requiredAmount) {
          insufficientInfo = { received: txAmount, required: requiredAmount };
          console.log(`⚠️ Мало АР от ${parsed.sender}: пришло ${txAmount} АР, нужно ${requiredAmount} АР`);
          continue;
        }

        const code = generateTicketCode();
        saveUsedTx(txId);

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
        saveSoldTicket(ticketRecord);
        notifyDiscord(ticketRecord);

        console.log(`✅ ОПЛАТА: ${parsed.sender} -> ${order.zone} (${txAmount} АР из ${requiredAmount}) | Код: ${code}`);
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

// ================= МАРШРУТЫ =================
app.get("/", (req, res) => {
  const inPublic = path.join(__dirname, "public", "index.html");
  const inRoot = path.join(__dirname, "index.html");
  if (fs.existsSync(inPublic)) return res.sendFile(inPublic);
  if (fs.existsSync(inRoot)) return res.sendFile(inRoot);
  res.status(404).send("Файл index.html не найден рядом с server.js");
});

app.post("/api/orders", (req, res) => {
  const { orderId, zone = "MAIN_HALL", nick = "" } = req.body || {};
  const amount = ZONE_PRICES[zone];
  if (!amount) {
    return res.status(400).json({ error: "Неверная зона билета" });
  }

  if (orderId && orders.has(orderId)) {
    const existing = orders.get(orderId);
    if (existing.status === "PENDING") {
      existing.zone = zone;
      existing.amount = amount;
      if (nick) existing.nick = String(nick).trim();
      return res.json({
        orderId: existing.id,
        tag: existing.tag,
        amount: existing.amount,
        zone: existing.zone
      });
    }
  }

  const newOrderId = "ORD-" + crypto.randomBytes(4).toString("hex").toUpperCase();
  const tag = "VPR-" + Math.floor(1000 + Math.random() * 9000);

  const order = {
    id: newOrderId,
    tag,
    zone,
    amount,
    nick: String(nick).trim(),
    status: "PENDING",
    createdAt: Date.now(),
    ticketCode: null
  };
  orders.set(newOrderId, order);

  for (const [id, o] of orders.entries()) {
    if (o.status === "PENDING" && Date.now() - o.createdAt > ORDER_LIFETIME_MS) {
      orders.delete(id);
    }
  }

  res.json({
    orderId: order.id,
    tag: order.tag,
    amount: order.amount,
    zone: order.zone
  });
});

app.post("/api/verify-ticket", async (req, res) => {
  const { orderId, nick, zone } = req.body || {};
  const cleanNick = String(nick || "").trim();

  if (!cleanNick || cleanNick.length < 2) {
    return res.status(400).json({ paid: false, error: "Введите корректный ник" });
  }

  let order = orderId ? orders.get(orderId) : null;

  if (!order) {
    const amount = ZONE_PRICES[zone];
    if (!amount) {
      return res.status(400).json({ paid: false, error: "Неверная зона билета" });
    }
    const fallbackId = "ORD-" + crypto.randomBytes(4).toString("hex").toUpperCase();
    order = {
      id: fallbackId,
      tag: String(req.body.tag || ""),
      zone,
      amount,
      nick: cleanNick,
      status: "PENDING",
      createdAt: Date.now() - 10_000,
      ticketCode: null
    };
    orders.set(order.id, order);
  }

  const result = await checkOrderPayment(order, cleanNick);

  res.json({
    ...result,
    zone: order.zone,
    amount: order.amount
  });
});

app.get("/api/admin/tickets", (req, res) => {
  if (req.query.key !== ADMIN_SECRET) {
    return res.status(403).json({ error: "Неверный ключ" });
  }
  res.json({
    totalSold: soldTickets.length,
    tickets: soldTickets
  });
});

app.listen(PORT, "0.0.0.0", () => {
  console.log(`🚀 Сервер VIPERR запущен на порту ${PORT}`);
});
