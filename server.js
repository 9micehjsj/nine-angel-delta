const express = require("express");
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const app = express();
app.set("trust proxy", 1);
app.disable("x-powered-by");
app.use(express.json({ limit: "32kb" }));

/* ======================================================================
   КОНФИГУРАЦИЯ
   ====================================================================== */
const PORT = Number(process.env.PORT) || 3000;
const DELTAMINE_TOKEN = (process.env.DELTAMINE_TOKEN || "").trim();
const TARGET_ACCOUNT_IDS = (process.env.TARGET_ACCOUNT_IDS || "11105,10879")
  .split(",")
  .map((s) => Number(s.trim()))
  .filter((n) => Number.isInteger(n) && n > 0);

const ALLOW_NICK_FALLBACK = process.env.ALLOW_NICK_FALLBACK === "true";
const ADMIN_SECRET = (process.env.ADMIN_SECRET || "").trim();
const DISCORD_WEBHOOK_URL = (process.env.DISCORD_WEBHOOK_URL || "").trim();

const ALLOWED_ORIGINS = new Set(
  (process.env.ALLOWED_ORIGINS || "")
    .split(",")
    .map((s) => s.trim().replace(/\/+$/, ""))
    .filter(Boolean)
);

const EPHEMERAL_HMAC_SECRET = crypto.randomBytes(32).toString("hex");
const ORDER_HMAC_SECRET =
  (process.env.ORDER_HMAC_SECRET || "").trim() ||
  (ADMIN_SECRET
    ? crypto.createHmac("sha256", ADMIN_SECRET).update("viperr-order-sig-v1").digest("hex")
    : EPHEMERAL_HMAC_SECRET);

if (!process.env.ORDER_HMAC_SECRET && !ADMIN_SECRET) {
  console.warn("[Security] ORDER_HMAC_SECRET и ADMIN_SECRET не заданы — подписи заказов сбросятся при рестарте.");
}
if (!ADMIN_SECRET) {
  console.warn("[Security] ADMIN_SECRET не задан — /api/admin/tickets будет возвращать 503.");
}
if (!ALLOW_NICK_FALLBACK) {
  console.log("[Security] Проверка оплаты: строгий режим по тегу VPR-xxxx (ALLOW_NICK_FALLBACK=false).");
} else {
  console.warn("[Security] ВНИМАНИЕ: включён ALLOW_NICK_FALLBACK=true — сверка по нику без тега менее безопасна.");
}

const UPSTASH_REDIS_REST_URL = (process.env.UPSTASH_REDIS_REST_URL || "").trim().replace(/\/+$/, "");
const UPSTASH_REDIS_REST_TOKEN = (process.env.UPSTASH_REDIS_REST_TOKEN || "").trim();
const HAS_UPSTASH_CONFIG = Boolean(UPSTASH_REDIS_REST_URL && UPSTASH_REDIS_REST_TOKEN);

const DATA_DIR_RAW = (process.env.DATA_DIR || "").trim();
const HAS_DATA_DIR = Boolean(DATA_DIR_RAW);
const STORAGE_DIR = HAS_DATA_DIR ? path.resolve(DATA_DIR_RAW) : __dirname;

const SERVER_BOOT_TIME = Date.now();
const PENDING_ORDER_TTL_MS = 25 * 60 * 1000;
const PAID_ORDER_TTL_MS = 2 * 60 * 60 * 1000;
const MAX_ORDERS_IN_MEMORY = 10_000;

const USED_TX_FILE = path.join(STORAGE_DIR, "used_tx.json");
const TICKETS_FILE = path.join(STORAGE_DIR, "tickets.json");
const MERCH_FILE = path.join(STORAGE_DIR, "merch_orders.json");

const ZONE_PRICES = {
  MAIN_HALL: 16,
  SIDE_LEFT: 24,
  SIDE_RIGHT: 24,
  VIP: 32
};

const MERCH_ITEMS = {
  MERCH_HEAD_KAI: { title: "Голова Kai Angel", price: 10 },
  MERCH_HEAD_9MICE: { title: "Голова 9mice", price: 10 },
  MERCH_SHIELD_RR: { title: "Щит с узором RR", price: 10 },
  MERCH_SIGN: { title: "Роспись", price: 8 },
  MERCH_VINYL: { title: "Пластинка с треком Viperr", price: 10 }
};

function resolveOrderProduct(key) {
  if (Object.prototype.hasOwnProperty.call(ZONE_PRICES, key)) {
    return { kind: "ticket", price: ZONE_PRICES[key], title: key };
  }
  if (Object.prototype.hasOwnProperty.call(MERCH_ITEMS, key)) {
    return { kind: "merch", price: MERCH_ITEMS[key].price, title: MERCH_ITEMS[key].title };
  }
  return null;
}

/* ======================================================================
   ЗАГОЛОВКИ БЕЗОПАСНОСТИ, CORS И RATE LIMIT
   ====================================================================== */
app.use((req, res, next) => {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Frame-Options", "DENY");
  res.setHeader("Referrer-Policy", "no-referrer");
  res.setHeader("Permissions-Policy", "camera=(), microphone=(), geolocation=()");

  const origin = req.headers.origin;
  if (origin) {
    const cleanOrigin = origin.replace(/\/+$/, "");
    const reqOrigin = `${req.protocol}://${req.get("host") || ""}`.replace(/\/+$/, "");
    if (cleanOrigin === reqOrigin || ALLOWED_ORIGINS.has(cleanOrigin)) {
      res.setHeader("Access-Control-Allow-Origin", origin);
      res.setHeader("Vary", "Origin");
      res.setHeader("Access-Control-Allow-Headers", "Content-Type, x-admin-key");
      res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
    }
  }

  if (req.method === "OPTIONS") return res.sendStatus(204);
  next();
});

const rateBuckets = new Map();

function createRateLimiter({ windowMs, max, name }) {
  return (req, res, next) => {
    const ip = req.ip || req.socket.remoteAddress || "unknown";
    const key = `${name}:${ip}`;
    const now = Date.now();
    let bucket = rateBuckets.get(key);
    if (!bucket || now >= bucket.resetAt) {
      bucket = { count: 0, resetAt: now + windowMs };
      rateBuckets.set(key, bucket);
    }
    bucket.count += 1;
    if (bucket.count > max) {
      const retryAfterSec = Math.max(1, Math.ceil((bucket.resetAt - now) / 1000));
      res.setHeader("Retry-After", String(retryAfterSec));
      return res.status(429).json({
        error: "Слишком много запросов. Подождите пару секунд и попробуйте снова."
      });
    }
    next();
  };
}

const ordersLimiter = createRateLimiter({ windowMs: 60_000, max: 25, name: "orders" });
const verifyLimiter = createRateLimiter({ windowMs: 60_000, max: 45, name: "verify" });
const adminLimiter = createRateLimiter({ windowMs: 60_000, max: 15, name: "admin" });
const publicLimiter = createRateLimiter({ windowMs: 60_000, max: 90, name: "public" });

/* ======================================================================
   УТИЛИТЫ
   ====================================================================== */
async function fetchWithTimeout(url, options = {}, timeoutMs = 8000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...options, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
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

function writeJsonAtomic(filePath, data) {
  ensureStorageDir();
  const tmpPath = `${filePath}.${process.pid}.${Date.now()}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(data, null, 2), "utf8");
  fs.renameSync(tmpPath, filePath);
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

function commentHasAnyTag(comment) {
  if (typeof comment !== "string") return false;
  return /(?:^|[^A-Z0-9])VPR-\d{4}(?=$|[^A-Z0-9])/i.test(comment.trim());
}

function normalizeNick(raw) {
  return String(raw || "").trim().replace(/\s+/g, " ");
}

function isValidNick(nick) {
  return nick.length >= 2 && nick.length <= 24 && !/[<>]/.test(nick);
}

function sanitizeNote(raw) {
  return String(raw || "").trim().slice(0, 60);
}

function normalizeTxTimeMs(rawTime) {
  const num = Number(rawTime);
  if (!Number.isFinite(num) || num <= 0) return 0;
  return num < 1e11 ? Math.round(num * 1000) : Math.round(num);
}

/* ======================================================================
   ХРАНИЛИЩЕ: UPSTASH REDIS (АТОМАРНОЕ HSETNX) ИЛИ АТОМАРНЫЕ JSON-ФАЙЛЫ
   ====================================================================== */
let upstashReady = false;
let upstashInitPromise = null;
let hasPersistentStorage = HAS_DATA_DIR;

let usedTxIds = new Set();
let soldTickets = [];
let soldMerch = [];
const soldByOrderId = new Map();
const soldByTxId = new Map();

function indexRecord(record) {
  if (!record || typeof record !== "object") return;
  if (record.txId) {
    const key = String(record.txId);
    usedTxIds.add(key);
    soldByTxId.set(key, record);
  }
  if (record.orderId) {
    soldByOrderId.set(String(record.orderId), record);
  }
}

function addRecordInMemory(record) {
  if (!record || typeof record !== "object") return;
  if (record.txId && soldByTxId.has(String(record.txId))) return;
  indexRecord(record);
  if (record.kind === "merch") soldMerch.push(record);
  else soldTickets.push(record);
}

async function upstashCommand(cmdArgs) {
  const res = await fetchWithTimeout(
    UPSTASH_REDIS_REST_URL,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${UPSTASH_REDIS_REST_TOKEN}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify(cmdArgs)
    },
    7000
  );
  if (!res.ok) throw new Error(`Upstash HTTP ${res.status}`);
  const data = await res.json();
  if (data && data.error) throw new Error(data.error);
  return data ? data.result : null;
}

function parseHgetallResult(raw) {
  const items = [];
  if (Array.isArray(raw)) {
    for (let i = 0; i < raw.length; i += 2) {
      items.push([String(raw[i]), raw[i + 1]]);
    }
  } else if (raw && typeof raw === "object") {
    for (const [k, v] of Object.entries(raw)) {
      items.push([String(k), v]);
    }
  }
  return items;
}

function loadLocalFiles() {
  ensureStorageDir();
  usedTxIds = new Set();
  soldTickets = [];
  soldMerch = [];
  soldByOrderId.clear();
  soldByTxId.clear();

  if (fs.existsSync(USED_TX_FILE)) {
    try {
      const parsed = JSON.parse(fs.readFileSync(USED_TX_FILE, "utf8"));
      if (Array.isArray(parsed)) parsed.forEach((id) => usedTxIds.add(String(id)));
    } catch (e) {
      console.error("[Storage] Ошибка чтения used_tx.json:", e.message);
    }
  }
  if (fs.existsSync(TICKETS_FILE)) {
    try {
      const parsed = JSON.parse(fs.readFileSync(TICKETS_FILE, "utf8"));
      if (Array.isArray(parsed)) {
        parsed.forEach((item) => addRecordInMemory({ ...item, kind: item.kind || "ticket" }));
      }
    } catch (e) {
      console.error("[Storage] Ошибка чтения tickets.json:", e.message);
    }
  }
  if (fs.existsSync(MERCH_FILE)) {
    try {
      const parsed = JSON.parse(fs.readFileSync(MERCH_FILE, "utf8"));
      if (Array.isArray(parsed)) {
        parsed.forEach((item) => addRecordInMemory({ ...item, kind: "merch" }));
      }
    } catch (e) {
      console.error("[Storage] Ошибка чтения merch_orders.json:", e.message);
    }
  }

  hasPersistentStorage = HAS_DATA_DIR;
  console.log(
    `[Storage] Локальное хранилище (${HAS_DATA_DIR ? `DATA_DIR=${STORAGE_DIR}` : "ephemeral"}) (tx: ${usedTxIds.size}, tickets: ${soldTickets.length}, merch: ${soldMerch.length})`
  );
}

async function initUpstashStorage() {
  const [txMembers, rawTickets, rawMerch, rawHash] = await Promise.all([
    upstashCommand(["SMEMBERS", "viperr:used_tx"]),
    upstashCommand(["LRANGE", "viperr:tickets", "0", "-1"]),
    upstashCommand(["LRANGE", "viperr:merch", "0", "-1"]),
    upstashCommand(["HGETALL", "viperr:tx_records"])
  ]);

  usedTxIds = new Set();
  soldTickets = [];
  soldMerch = [];
  soldByOrderId.clear();
  soldByTxId.clear();

  if (Array.isArray(txMembers)) {
    txMembers.forEach((id) => usedTxIds.add(String(id)));
  }

  const safeParse = (item) => {
    try {
      return typeof item === "string" ? JSON.parse(item) : item;
    } catch {
      return null;
    }
  };

  if (Array.isArray(rawTickets)) {
    rawTickets.map(safeParse).filter(Boolean).forEach((r) => addRecordInMemory({ ...r, kind: r.kind || "ticket" }));
  }
  if (Array.isArray(rawMerch)) {
    rawMerch.map(safeParse).filter(Boolean).forEach((r) => addRecordInMemory({ ...r, kind: "merch" }));
  }
  for (const [txKey, rawVal] of parseHgetallResult(rawHash)) {
    const parsed = safeParse(rawVal);
    if (parsed) addRecordInMemory({ ...parsed, txId: parsed.txId || txKey });
  }

  soldTickets.sort((a, b) => Date.parse(a.paidAt || 0) - Date.parse(b.paidAt || 0));
  soldMerch.sort((a, b) => Date.parse(a.paidAt || 0) - Date.parse(b.paidAt || 0));

  upstashReady = true;
  hasPersistentStorage = true;
  console.log(
    `[Storage] Upstash Redis подключён (tx: ${usedTxIds.size}, tickets: ${soldTickets.length}, merch: ${soldMerch.length})`
  );
}

async function initStorage() {
  if (HAS_UPSTASH_CONFIG) {
    try {
      await initUpstashStorage();
      return;
    } catch (err) {
      console.error("[Storage] Upstash недоступен на старте:", err.message);
      upstashReady = false;
      hasPersistentStorage = false;
      return;
    }
  }
  loadLocalFiles();
}

async function ensureUpstashConnected() {
  if (!HAS_UPSTASH_CONFIG) return true;
  if (upstashReady) return true;
  if (!upstashInitPromise) {
    upstashInitPromise = initUpstashStorage()
      .then(() => true)
      .catch((err) => {
        console.error("[Storage] Повторное подключение к Upstash не удалось:", err.message);
        upstashReady = false;
        return false;
      })
      .finally(() => {
        upstashInitPromise = null;
      });
  }
  return upstashInitPromise;
}

async function commitPaidRecord(record) {
  const txId = String(record.txId);
  if (usedTxIds.has(txId)) return { status: "duplicate" };

  if (HAS_UPSTASH_CONFIG) {
    const ready = await ensureUpstashConnected();
    if (!ready) return { status: "storage_error" };

    try {
      const json = JSON.stringify(record);
      const inserted = await upstashCommand(["HSETNX", "viperr:tx_records", txId, json]);
      if (Number(inserted) !== 1) {
        usedTxIds.add(txId);
        return { status: "duplicate" };
      }

      addRecordInMemory(record);

      // Зеркалирование в старые ключи для обратной совместимости (best-effort)
      const listKey = record.kind === "merch" ? "viperr:merch" : "viperr:tickets";
      Promise.allSettled([
        upstashCommand(["SADD", "viperr:used_tx", txId]),
        upstashCommand(["RPUSH", listKey, json])
      ]).catch(() => {});

      return { status: "ok" };
    } catch (err) {
      console.error("[Storage] Ошибка HSETNX в Upstash:", err.message);
      return { status: "storage_error" };
    }
  }

  const prevUsed = new Set(usedTxIds);
  const prevTicketsLen = soldTickets.length;
  const prevMerchLen = soldMerch.length;

  try {
    usedTxIds.add(txId);
    writeJsonAtomic(USED_TX_FILE, [...usedTxIds]);
    if (record.kind === "merch") {
      soldMerch.push(record);
      writeJsonAtomic(MERCH_FILE, soldMerch);
    } else {
      soldTickets.push(record);
      writeJsonAtomic(TICKETS_FILE, soldTickets);
    }
    indexRecord(record);
    return { status: "ok" };
  } catch (err) {
    console.error("[Storage] Ошибка записи локального файла:", err.message);
    usedTxIds = prevUsed;
    soldTickets.length = prevTicketsLen;
    soldMerch.length = prevMerchLen;
    return { status: "storage_error" };
  }
}

/* ======================================================================
   ЗАКАЗЫ, ОЧИСТКА ПАМЯТИ И ИНТЕГРАЦИЯ С БАНКОМ DELTAMINE
   ====================================================================== */
const orders = new Map();
const orderLocks = new Map();
let cachedAccounts = [];
let lastFetchTime = 0;
let fetchInProgress = null;

function pruneMemory() {
  const now = Date.now();
  for (const [id, o] of orders.entries()) {
    const ttl = o.status === "PAID" ? PAID_ORDER_TTL_MS : PENDING_ORDER_TTL_MS;
    const baseTime = o.status === "PAID" ? (o.paidAt || o.createdAt) : o.createdAt;
    if (now - baseTime > ttl) orders.delete(id);
  }
  if (orders.size > MAX_ORDERS_IN_MEMORY) {
    const excess = orders.size - MAX_ORDERS_IN_MEMORY;
    let removed = 0;
    for (const [id] of orders.entries()) {
      orders.delete(id);
      removed += 1;
      if (removed >= excess) break;
    }
  }
  for (const [key, bucket] of rateBuckets.entries()) {
    if (now >= bucket.resetAt) rateBuckets.delete(key);
  }
}

setInterval(pruneMemory, 60_000).unref();

async function fetchDeltaMineAccounts() {
  if (!DELTAMINE_TOKEN) {
    console.error("[DeltaMine] Не задан DELTAMINE_TOKEN!");
    return { ok: false, accounts: [], error: "Сервер проверки оплаты не настроен (нет токена)." };
  }
  const now = Date.now();
  if (now - lastFetchTime < 3000 && cachedAccounts.length > 0) {
    return { ok: true, accounts: cachedAccounts };
  }
  if (fetchInProgress) return fetchInProgress;

  fetchInProgress = (async () => {
    try {
      const res = await fetchWithTimeout(
        "https://api.delta-mine.fun/api/bank",
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${DELTAMINE_TOKEN}`,
            Accept: "application/json",
            "User-Agent": "ViperrDeltaTicketServer/2.0"
          }
        },
        8000
      );
      if (res.status === 401 || res.status === 403) {
        console.error(`[DeltaMine] Ошибка авторизации (${res.status})! Обновите DELTAMINE_TOKEN.`);
        return { ok: false, accounts: cachedAccounts, error: "Ошибка доступа к банку Дельты. Сообщите организатору." };
      }
      if (!res.ok) {
        return { ok: false, accounts: cachedAccounts, error: `Банк Дельты временно недоступен (${res.status}).` };
      }
      const data = await res.json();
      cachedAccounts = Array.isArray(data.accounts) ? data.accounts : [];
      lastFetchTime = Date.now();
      return { ok: true, accounts: cachedAccounts };
    } catch (err) {
      console.error("[DeltaMine] Ошибка сети:", err.message);
      return { ok: false, accounts: cachedAccounts, error: "Нет связи с банком Дельты. Попробуйте чуть позже." };
    } finally {
      fetchInProgress = null;
    }
  })();

  return fetchInProgress;
}

function parseTransfer(text) {
  if (typeof text !== "string") return null;
  const trimmed = text.trim();
  if (!trimmed.startsWith("Перевод от ")) return null;
  const rest = trimmed.slice("Перевод от ".length);
  const [senderRaw, ...commentParts] = rest.split(" · ");
  return { sender: senderRaw.trim(), comment: commentParts.join(" · ").trim() };
}

function generateTicketCode(prefix = "RR") {
  const part = () => crypto.randomBytes(2).toString("hex").toUpperCase();
  return `${prefix}-${part()}-${part()}`;
}

async function notifyDiscord(record) {
  if (!DISCORD_WEBHOOK_URL) return;
  try {
    const content =
      record.kind === "merch"
        ? `🛍 **Новый предзаказ мерча оплачен!**\nИгрок: \`${record.nick}\`\nТовар: \`${record.itemTitle}\` (${record.amount} АР)${record.note ? `\nКомментарий: \`${record.note}\`` : ""}\nТег: \`${record.tag || "-"}\`\nКод выдачи: \`${record.code}\``
        : `🎟 **Новый билет оплачен!**\nИгрок: \`${record.nick}\`\nЗона: \`${record.zone}\` (${record.amount} АР)\nТег: \`${record.tag || "-"}\`\nКод прохода: \`${record.code}\``;

    await fetchWithTimeout(
      DISCORD_WEBHOOK_URL,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content })
      },
      5000
    );
  } catch (e) {
    console.error("[Discord] Ошибка webhook:", e.message);
  }
}

function buildPublicStats() {
  const zoneCounts = { MAIN_HALL: 0, SIDE_LEFT: 0, SIDE_RIGHT: 0, VIP: 0 };
  for (const t of soldTickets) {
    if (Object.prototype.hasOwnProperty.call(zoneCounts, t.zone)) {
      zoneCounts[t.zone] += 1;
    }
  }
  const recentAttendees = soldTickets
    .slice(-20)
    .reverse()
    .map((t) => ({ nick: t.nick, zone: t.zone }));

  return {
    totalSold: soldTickets.length,
    totalMerchSold: soldMerch.length,
    zoneCounts,
    recentAttendees
  };
}

async function checkOrderPaymentUnlocked(order, enteredNick) {
  const cleanNick = normalizeNick(enteredNick || order.nick || "");
  if (!isValidNick(cleanNick)) {
    return { paid: false, error: "Введите корректный ник (2–24 символа)." };
  }

  const persisted = soldByOrderId.get(order.id);
  if (persisted) {
    order.status = "PAID";
    order.ticketCode = persisted.code;
    order.paidAmount = persisted.amount;
    order.paidAt = Date.parse(persisted.paidAt || 0) || order.createdAt;
  }

  if (order.status === "PAID") {
    const ownerNick = order.nick || (persisted && (persisted.enteredNick || persisted.nick)) || "";
    if (ownerNick && ownerNick.toLowerCase() !== cleanNick.toLowerCase()) {
      return { paid: false, error: "Этот заказ уже оплачен для другого ника. Оформите новый заказ." };
    }
    return {
      paid: true,
      code: order.ticketCode,
      paidAmount: order.paidAmount || order.amount,
      kind: order.kind || "ticket"
    };
  }

  order.nick = cleanNick;

  const requiredAmount = Number(order.amount);
  if (!Number.isFinite(requiredAmount) || requiredAmount <= 0) return { paid: false };

  const bankRes = await fetchDeltaMineAccounts();
  if (!bankRes.ok && bankRes.accounts.length === 0) {
    return { paid: false, error: bankRes.error || "Ошибка связи с банком Дельты." };
  }

  const targetAccounts = bankRes.accounts.filter((acc) => TARGET_ACCOUNT_IDS.includes(Number(acc.id)));
  let insufficientInfo = null;

  for (const account of targetAccounts) {
    const history = [...(account.history || [])].sort(
      (a, b) => normalizeTxTimeMs(a.time) - normalizeTxTimeMs(b.time)
    );

    for (const tx of history) {
      const txAmount = Number(tx.delta);
      if (!Number.isFinite(txAmount) || txAmount <= 0) continue;

      const txTimeMs = normalizeTxTimeMs(tx.time);
      if (!txTimeMs) continue;

      const parsed = parseTransfer(tx.text);
      if (!parsed) continue;

      const txId = `${account.id}_${txTimeMs}_${tx.delta}_${tx.after ?? ""}`;
      if (usedTxIds.has(txId)) continue;

      const matchesOrderWindow = txTimeMs >= order.createdAt - 10_000;
      const matchesBootWindow = hasPersistentStorage ? true : txTimeMs >= SERVER_BOOT_TIME - 10_000;
      if (!matchesOrderWindow || !matchesBootWindow) continue;

      const hasTagInComment = commentHasExactTag(parsed.comment, order.tag);
      const hasOtherTag = !hasTagInComment && commentHasAnyTag(parsed.comment);
      const nickMatches = parsed.sender.toLowerCase() === cleanNick.toLowerCase();

      const matched = hasTagInComment || (ALLOW_NICK_FALLBACK && nickMatches && !hasOtherTag);
      if (!matched) continue;

      if (txAmount < requiredAmount) {
        insufficientInfo = { received: txAmount, required: requiredAmount };
        continue;
      }

      const isMerch = order.kind === "merch";
      const code = generateTicketCode(isMerch ? "MR" : "RR");
      const record = {
        orderId: order.id,
        tag: order.tag,
        kind: order.kind || "ticket",
        code,
        nick: parsed.sender,
        enteredNick: cleanNick,
        zone: order.zone,
        itemTitle: order.itemTitle || order.zone,
        note: order.note || "",
        amount: txAmount,
        requiredAmount,
        accountId: account.id,
        comment: parsed.comment,
        txId,
        paidAt: new Date(txTimeMs).toISOString()
      };

      const commit = await commitPaidRecord(record);
      if (commit.status === "duplicate") continue;
      if (commit.status === "storage_error") {
        return {
          paid: false,
          storageError: true,
          error: "Временная ошибка сохранения билета. Не переводите АРы повторно — попробуйте проверку через пару секунд."
        };
      }

      order.status = "PAID";
      order.ticketCode = code;
      order.paidAmount = txAmount;
      order.paidAt = txTimeMs;

      notifyDiscord(record);
      return { paid: true, code, paidAmount: txAmount, kind: record.kind };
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

/* ======================================================================
   СТАТИКА
   ====================================================================== */
const serveStaticFile = (fileName, cacheHeader) => (req, res) => {
  const file = path.join(__dirname, fileName);
  if (!fs.existsSync(file)) return res.sendStatus(404);
  if (cacheHeader) res.setHeader("Cache-Control", cacheHeader);
  res.sendFile(file);
};

app.get("/", serveStaticFile("index.html", "no-cache"));
app.get("/style.css", serveStaticFile("style.css", "public, max-age=3600"));
app.get("/app.js", serveStaticFile("app.js", "public, max-age=3600"));
app.get("/favicon.png", serveStaticFile("favicon.png", "public, max-age=86400"));

/* ======================================================================
   API
   ====================================================================== */
app.get("/health", (req, res) => {
  res.setHeader("Cache-Control", "no-store");
  res.json({
    ok: true,
    uptimeSec: Math.floor(process.uptime()),
    persistence: upstashReady ? "upstash" : HAS_UPSTASH_CONFIG ? "upstash_degraded" : HAS_DATA_DIR ? "data_dir" : "ephemeral",
    strictTagMode: !ALLOW_NICK_FALLBACK,
    soldTickets: soldTickets.length,
    soldMerch: soldMerch.length,
    activeOrders: orders.size
  });
});

app.get("/api/public/attendees", publicLimiter, (req, res) => {
  res.setHeader("Cache-Control", "no-store");
  res.json({ attendees: buildPublicStats().recentAttendees });
});

app.get("/api/public/stats", publicLimiter, (req, res) => {
  res.setHeader("Cache-Control", "no-store");
  res.json(buildPublicStats());
});

app.post("/api/orders", ordersLimiter, (req, res) => {
  res.setHeader("Cache-Control", "no-store");
  const { orderId, zone = "MAIN_HALL", nick = "", note = "", forceNew = false } = req.body || {};
  const product = resolveOrderProduct(zone);
  if (!product) return res.status(400).json({ error: "Неверная позиция заказа" });

  const cleanNote = sanitizeNote(note);
  const cleanNick = normalizeNick(nick).slice(0, 24);

  if (!forceNew && typeof orderId === "string" && orders.has(orderId)) {
    const existing = orders.get(orderId);
    if (existing.status === "PENDING" && !soldByOrderId.has(existing.id)) {
      existing.zone = zone;
      existing.amount = product.price;
      existing.kind = product.kind;
      existing.itemTitle = product.title;
      if (cleanNick) existing.nick = cleanNick;
      if (typeof note === "string") existing.note = cleanNote;
      return res.json({
        orderId: existing.id,
        tag: existing.tag,
        amount: existing.amount,
        zone: existing.zone,
        kind: existing.kind,
        createdAt: existing.createdAt,
        orderSig: signOrder(existing)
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
    kind: product.kind,
    itemTitle: product.title,
    amount: product.price,
    nick: cleanNick,
    note: cleanNote,
    status: "PENDING",
    createdAt,
    ticketCode: null
  };
  orders.set(newOrderId, order);

  if (orders.size > MAX_ORDERS_IN_MEMORY) pruneMemory();

  res.json({
    orderId: order.id,
    tag: order.tag,
    amount: order.amount,
    zone: order.zone,
    kind: order.kind,
    createdAt: order.createdAt,
    orderSig: signOrder(order)
  });
});

app.post("/api/verify-ticket", verifyLimiter, async (req, res) => {
  res.setHeader("Cache-Control", "no-store");
  const { orderId, nick, zone, tag, createdAt, orderSig, note } = req.body || {};
  const cleanNick = normalizeNick(nick);
  if (!isValidNick(cleanNick)) {
    return res.status(400).json({ paid: false, error: "Введите корректный ник (2–24 символа)." });
  }

  let order = typeof orderId === "string" && orders.has(orderId) ? orders.get(orderId) : null;

  if (!order) {
    const product = resolveOrderProduct(zone);
    if (!product) {
      return res.status(400).json({ paid: false, error: "Неверная позиция заказа." });
    }

    const parsedCreatedAt = Number(createdAt);
    const validOrderId = typeof orderId === "string" && /^ORD-[A-F0-9]{6,24}$/i.test(orderId);
    const validTag = typeof tag === "string" && /^VPR-\d{4}$/.test(tag);
    const hasValidSig =
      validOrderId &&
      validTag &&
      Number.isFinite(parsedCreatedAt) &&
      verifyOrderSig({ id: orderId, tag, zone, createdAt: parsedCreatedAt }, orderSig);
    const isPersistedPaid = hasValidSig && soldByOrderId.has(orderId);
    const now = Date.now();
    const validTime =
      Number.isFinite(parsedCreatedAt) &&
      now - parsedCreatedAt <= PENDING_ORDER_TTL_MS &&
      parsedCreatedAt <= now + 60_000;

    if (!hasValidSig || (!isPersistedPaid && !validTime)) {
      return res.status(400).json({
        paid: false,
        expired: true,
        error: "Заказ истёк или подпись устарела. Нажмите «Новый тег» или откройте окно покупки заново."
      });
    }

    order = {
      id: orderId,
      tag,
      zone,
      kind: product.kind,
      itemTitle: product.title,
      amount: product.price,
      nick: cleanNick,
      note: sanitizeNote(note),
      status: "PENDING",
      createdAt: parsedCreatedAt,
      ticketCode: null
    };
    orders.set(order.id, order);
  } else if (order.status === "PENDING" && typeof note === "string") {
    order.note = sanitizeNote(note);
  }

  const result = await checkOrderPayment(order, cleanNick);
  const statusCode = result.storageError ? 503 : 200;
  res.status(statusCode).json({
    ...result,
    zone: order.zone,
    amount: order.amount,
    kind: order.kind || "ticket"
  });
});

app.get("/api/admin/tickets", adminLimiter, (req, res) => {
  res.setHeader("Cache-Control", "no-store");
  if (!ADMIN_SECRET) {
    return res.status(503).json({ error: "ADMIN_SECRET не настроен на сервере" });
  }

  const authHeader = String(req.get("authorization") || "").trim();
  const bearerKey = authHeader.toLowerCase().startsWith("bearer ") ? authHeader.slice(7).trim() : "";
  const providedKey = String(req.get("x-admin-key") || bearerKey || "").trim();

  if (!safeSecretEqual(providedKey, ADMIN_SECRET)) {
    return res.status(403).json({
      error: "Неверный ключ. Передайте секрет в заголовке x-admin-key."
    });
  }

  res.json({
    totalSold: soldTickets.length,
    tickets: soldTickets,
    totalMerchSold: soldMerch.length,
    merchOrders: soldMerch
  });
});

app.use("/api", (req, res) => {
  res.status(404).json({ error: "API маршрут не найден" });
});

app.use((err, req, res, next) => {
  if (err && err.type === "entity.parse.failed") {
    return res.status(400).json({ error: "Некорректный JSON в теле запроса" });
  }
  console.error("[Server] Необработанная ошибка:", err);
  res.status(500).json({ error: "Внутренняя ошибка сервера" });
});

let server;
initStorage()
  .catch((err) => {
    console.error("[Storage] Ошибка старта хранилища:", err.message);
  })
  .finally(() => {
    server = app.listen(PORT, "0.0.0.0", () => {
      console.log(`🚀 Сервер VIPERR запущен на порту ${PORT}`);
    });
  });

function shutdown(signal) {
  console.log(`[Server] Получен ${signal}, корректное завершение...`);
  if (server) {
    server.close(() => process.exit(0));
    setTimeout(() => process.exit(1), 5000).unref();
  } else {
    process.exit(0);
  }
}
process.on("SIGTERM", () => shutdown("SIGTERM"));
process.on("SIGINT", () => shutdown("SIGINT"));
