import crypto from "node:crypto";
import { neon } from "@neondatabase/serverless";

const COOKIE_NAME = "recibos_session";
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 30; // 30 days
const DEFAULT_PAYER = "ANDRIEA CLEMENTE DA SILA SEVERINI";

const SEED_ROWS = [
  ["Augusto", "Manutenção", "D", [4, 11, 18]],
  ["Bruno", "Atendente", "N", [14, 28]],
  ["Carolina", "Garçom", "N", [1, 7, 13, 14, 19, 20, 21, 28]],
  ["Daniel", "Garçom", "D", [1, 7, 8, 9, 14, 15, 20, 21, 28]],
  ["Davi", "Garçom", "N", [1, 7, 8, 14, 15]],
  ["Edcarlos", "Gerente", "N", [1, 7, 14, 20, 21]],
  ["Gabriel", "Garçom", "D", [1, 7, 8, 9, 14, 15, 20, 21, 28, 29]],
  ["Giovanna", "Recepção", "N", [1, 5, 6, 7, 8, 9, 12, 13, 14, 15, 16, 20, 21, 22, 28, 29]],
  ["Glenda", "Auxiliar de cozinha", "D", [1, 5, 6, 7, 8, 12, 13, 14, 15, 20, 21, 22, 27, 28]],
  ["Glenda", "Pizzaiolo", "N", [1, 7, 8, 13, 14, 19, 20, 21]],
  ["Gudryel", "Pizzaiolo", "N", [1, 7, 8, 13, 14, 19, 20, 21, 28]],
  ["Guilherme", "Pizzaiolo", "N", [1, 6, 7, 13, 14, 19, 20, 21, 28]],
  ["Jean", "Garçom", "N", [1, 6, 7, 8, 13, 14, 15, 20, 21, 28]],
  ["Jeniffer", "Auxiliar de cozinha", "D", [1, 2, 6, 7, 8, 13, 14, 15, 20, 21, 22]],
  ["Ketelen", "Garçom", "D", [1, 2, 7, 8, 9, 14, 15, 16, 20, 21, 22, 28]],
  ["Larissa", "Recepção", "D", [15, 20, 21]],
  ["Larissa", "Recepção", "N", [7, 14, 20, 21]],
  ["Leonardo", "Entregador", "N", [7, 8, 13, 14, 15, 19, 20, 21, 22, 27]],
  ["Liliane", "Garçom", "D", [6, 7, 8, 13, 14, 15, 19, 20, 21, 22, 27]],
  ["Liliane", "Garçom", "N", [14, 19, 20, 21, 22]],
  ["Lorena", "Recepção", "D", [1, 7, 8, 14, 15, 19, 20, 21, 28]],
  ["Lorena", "Atendente", "N", [2, 3, 19, 21]],
  ["Lucas", "Recepção", "D", [5, 6, 19, 20, 21, 22]],
  ["Lucas", "Recepção", "N", [1, 4, 5, 8, 9, 14, 15, 16, 19, 20, 21, 22, 29]],
  ["Lucia", "Garçom", "D", [1, 6, 7, 13, 14, 19, 20, 21, 28]],
  ["Lucia", "Atendente", "N", [1, 7, 8, 14, 15, 16, 20, 21, 22]],
  ["Lucia", "Garçom", "N", [1, 2, 3]],
  ["Luka", "Pizzaiolo", "N", [1, 2]],
  ["Malika", "Auxiliar de cozinha", "D", [1, 6, 7, 8, 9, 14, 15, 16, 20, 21, 22, 29]],
  ["Marcelo", "Garçom", "N", [1, 6, 7, 8, 14, 20, 21, 22]],
  ["Maria Luiza", "Garçom", "D", [1, 6, 7, 8, 13, 14, 15, 19, 20, 21, 22]],
  ["Maria Luiza", "Garçom", "N", [1, 2, 6, 7, 8, 9, 13, 14, 15, 16, 20, 21, 22, 28, 29]],
  ["Nilza", "Auxiliar de cozinha", "D", [1, 2, 7, 8, 9, 14, 15, 21, 22]],
  ["Pedro", "Garçom", "D", [7, 8, 14, 15, 20, 21, 22]],
  ["Pedro", "Garçom", "N", [1, 2, 7, 8, 9, 14, 15, 16, 20, 21, 22]],
  ["Rafael", "Pizzaiolo", "N", [1, 2, 4, 5, 7, 8, 9, 13, 14, 15, 16, 20, 21]],
  ["Rafaela", "Recepção", "D", [11, 12, 13, 14, 19, 20, 21, 22, 29]],
  ["Rafaela", "Garçom", "N", [1, 4, 5, 6, 7, 11, 12, 13, 14, 19, 20, 21, 22, 29]],
  ["Samuel", "Garçom", "D", [21, 22, 28]],
  ["Thalia Candido", "Garçom", "D", [20, 21, 22, 28, 29]],
  ["Victor", "Pizzaiolo", "N", [20, 21, 22, 28, 29]],
  ["Vilva", "Cozinheira", "N", [1, 2, 7, 8, 9, 14, 15, 16, 20, 21, 22, 28, 29]],
  ["Vivi", "Garçom", "D", [1, 2, 5, 6, 7, 8, 9, 12, 13, 14, 15, 16, 19, 20, 21, 22]],
];

const EXTRA_MARCOS_PEOPLE = [
  { id: "1797957932366-54jiop", name: "Akiane", role: "Garçom", defaultShiftType: "D", document: "", rateDay: 130, rateNight: 130, rateHour: 25 },
  { id: "1797958514701-vziomb", name: "Cleiton", role: "", defaultShiftType: "D", document: "", rateDay: 130, rateNight: 130, rateHour: 25 },
  { id: "1797962848586-7z655g", name: "Jonas", role: "", defaultShiftType: "", document: "", rateDay: 130, rateNight: 130, rateHour: 25 },
  { id: "1797962919246-wt0ttl", name: "Kaique", role: "Pizzaiolo", defaultShiftType: "", document: "", rateDay: 130, rateNight: 130, rateHour: 25 },
];

const NIGHT_150_NAMES = new Set(["Carolina", "Davi", "Edcarlos", "Giovanna", "Jean", "Marcelo"]);

function buildMarcosInitialStore() {
  const mergedMap = new Map();
  SEED_ROWS.forEach(([rawName, rawRole, type, days]) => {
    const name = rawName.trim();
    const key = name.toLowerCase();
    if (!mergedMap.has(key)) {
      mergedMap.set(key, {
        name,
        roles: new Set(),
        types: new Set(),
        dayShifts: new Map(),
      });
    }
    const entry = mergedMap.get(key);
    if (rawRole) entry.roles.add(rawRole.trim());
    entry.types.add(type);
    days.forEach((day) => {
      const existing = entry.dayShifts.get(day);
      if (!existing) entry.dayShifts.set(day, type);
      else if (existing !== type) entry.dayShifts.set(day, "DN");
    });
  });

  const people = [];
  const shifts = {};
  let index = 0;
  mergedMap.forEach((entry) => {
    index += 1;
    const id = `seed-${String(index).padStart(2, "0")}`;
    const defaultShiftType = entry.types.size > 1 ? "DN" : ([...entry.types][0] || "");
    people.push({
      id,
      name: entry.name,
      role: [...entry.roles].join(" / "),
      defaultShiftType,
      document: "",
      rateDay: 130,
      rateNight: NIGHT_150_NAMES.has(entry.name) ? 150 : 130,
      rateHour: 25,
    });
    entry.dayShifts.forEach((type, day) => {
      shifts[`${id}|2026-11-${String(day).padStart(2, "0")}`] = type;
    });
  });

  EXTRA_MARCOS_PEOPLE.forEach((person) => people.push({ ...person }));
  people.sort((a, b) => a.name.localeCompare(b.name, "pt-BR", { sensitivity: "base" }));

  return {
    version: 5,
    people,
    shifts,
    hours: {},
    receipts: [],
    nextReceiptNo: 61,
    settings: {
      payer: DEFAULT_PAYER,
      city: "Pardinho",
      generalRateDay: 130,
      generalRateNight: 130,
      generalRateHour: 25,
    },
  };
}

export function getSql() {
  const url = process.env.DATABASE_URL || process.env.POSTGRES_URL;
  if (!url) {
    throw new Error("DATABASE_URL não configurada no ambiente.");
  }
  return neon(url);
}

export function hashPassword(password) {
  return crypto.createHash("sha256").update(String(password ?? "")).digest("hex");
}

function getSessionSecret() {
  return (
    process.env.SESSION_SECRET
    || process.env.DATABASE_URL
    || process.env.POSTGRES_URL
    || "planilha-recibos-dev-secret"
  );
}

export function createSessionToken(username) {
  const exp = Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS;
  const payload = Buffer.from(JSON.stringify({ u: username, exp })).toString("base64url");
  const sig = crypto.createHmac("sha256", getSessionSecret()).update(payload).digest("base64url");
  return `${payload}.${sig}`;
}

export function verifySessionToken(token) {
  if (!token || typeof token !== "string" || !token.includes(".")) return null;
  const [payload, sig] = token.split(".");
  if (!payload || !sig) return null;
  const expectedSig = crypto.createHmac("sha256", getSessionSecret()).update(payload).digest("base64url");
  const sigBuf = Buffer.from(sig);
  const expectedBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
    return null;
  }
  try {
    const decoded = JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
    if (!decoded?.u || !decoded?.exp || decoded.exp < Math.floor(Date.now() / 1000)) {
      return null;
    }
    return String(decoded.u);
  } catch {
    return null;
  }
}

export function parseCookies(req) {
  const header = req.headers?.cookie || "";
  const out = {};
  header.split(";").forEach((part) => {
    const idx = part.indexOf("=");
    if (idx <= 0) return;
    const key = part.slice(0, idx).trim();
    const val = part.slice(idx + 1).trim();
    try {
      out[key] = decodeURIComponent(val);
    } catch {
      out[key] = val;
    }
  });
  return out;
}

export function getAuthenticatedUser(req) {
  const cookies = parseCookies(req);
  return verifySessionToken(cookies[COOKIE_NAME]);
}

export function setSessionCookie(res, username) {
  const token = createSessionToken(username);
  const isProd = process.env.NODE_ENV === "production" || Boolean(process.env.VERCEL);
  const parts = [
    `${COOKIE_NAME}=${encodeURIComponent(token)}`,
    "Path=/",
    "HttpOnly",
    "SameSite=Lax",
    `Max-Age=${SESSION_TTL_SECONDS}`,
  ];
  if (isProd) parts.push("Secure");
  res.setHeader("Set-Cookie", parts.join("; "));
}

export function clearSessionCookie(res) {
  const isProd = process.env.NODE_ENV === "production" || Boolean(process.env.VERCEL);
  const parts = [
    `${COOKIE_NAME}=`,
    "Path=/",
    "HttpOnly",
    "SameSite=Lax",
    "Max-Age=0",
  ];
  if (isProd) parts.push("Secure");
  res.setHeader("Set-Cookie", parts.join("; "));
}

let schemaReadyPromise = null;

export function buildTemplateStore({
  payer = DEFAULT_PAYER,
  city = "Pardinho",
  clubName = "",
  enterprise = "",
  cnpj = "",
  empty = false,
} = {}) {
  const base = buildMarcosInitialStore();
  return {
    ...base,
    people: empty ? [] : base.people,
    shifts: empty ? {} : base.shifts,
    hours: {},
    receipts: [],
    nextReceiptNo: empty ? 1 : 61,
    settings: {
      ...base.settings,
      payer,
      city,
      clubName,
      enterprise,
      cnpj,
    },
  };
}

export async function ensureSchemaAndSeed(sql) {
  if (!schemaReadyPromise) {
    schemaReadyPromise = (async () => {
      await sql`
        CREATE TABLE IF NOT EXISTS app_stores (
          username TEXT PRIMARY KEY,
          password_hash TEXT NOT NULL,
          role TEXT NOT NULL DEFAULT 'user',
          data JSONB NOT NULL,
          updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
      `;
      await sql`
        ALTER TABLE app_stores
        ADD COLUMN IF NOT EXISTS role TEXT NOT NULL DEFAULT 'user'
      `;
      await sql`
        CREATE TABLE IF NOT EXISTS app_store_history (
          id BIGSERIAL PRIMARY KEY,
          username TEXT NOT NULL,
          data JSONB NOT NULL,
          reason TEXT NOT NULL DEFAULT 'auto',
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
      `;
      await sql`
        CREATE INDEX IF NOT EXISTS idx_app_store_history_user_created
        ON app_store_history (username, created_at DESC)
      `;
      const initialData = buildMarcosInitialStore();
      const marcosHash = hashPassword("2112");
      await sql`
        INSERT INTO app_stores (username, password_hash, role, data)
        VALUES (${"marcos"}, ${marcosHash}, ${"user"}, ${JSON.stringify(initialData)}::jsonb)
        ON CONFLICT (username) DO NOTHING
      `;
      const admData = buildTemplateStore({ payer: "MOMENTUM EMPREENDIMENTOS IMOBILIÁRIOS LTDA", city: "Pardinho", cnpj: "47.686.555/0001-00", empty: true });
      const admHash = hashPassword("adm2026");
      await sql`
        INSERT INTO app_stores (username, password_hash, role, data)
        VALUES (${"adm"}, ${admHash}, ${"adm"}, ${JSON.stringify(admData)}::jsonb)
        ON CONFLICT (username) DO UPDATE SET role = 'adm'
      `;
    })().catch((err) => {
      schemaReadyPromise = null;
      throw err;
    });
  }
  return schemaReadyPromise;
}
