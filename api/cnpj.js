import { ensureSchemaAndSeed, getAuthenticatedUser, getSql } from "./_db.js";

function formatCnpj(digits) {
  return digits.replace(/^(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})$/, "$1.$2.$3/$4-$5");
}

async function fetchWithTimeout(url, ms = 6000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), ms);
  try {
    return await fetch(url, {
      headers: { Accept: "application/json", "User-Agent": "PlanilhaRecibos/1.0" },
      signal: controller.signal,
    });
  } finally {
    clearTimeout(timer);
  }
}

export default async function handler(req, res) {
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    return res.status(405).json({ error: "Método não permitido." });
  }

  const caller = getAuthenticatedUser(req);
  if (!caller) {
    return res.status(401).json({ error: "Não autenticado." });
  }

  try {
    const sql = getSql();
    await ensureSchemaAndSeed(sql);
    const callerRows = await sql`SELECT role FROM app_stores WHERE username = ${caller} LIMIT 1`;
    if (!callerRows.length || callerRows[0].role !== "adm") {
      return res.status(403).json({ error: "Acesso restrito ao administrador." });
    }

    const digits = String(req.query?.cnpj || "").replace(/\D/g, "");
    if (digits.length !== 14) {
      return res.status(400).json({ error: "Informe um CNPJ válido com 14 dígitos." });
    }

    // 1. BrasilAPI
    try {
      const r1 = await fetchWithTimeout(`https://brasilapi.com.br/api/cnpj/v1/${digits}`);
      if (r1.ok) {
        const d1 = await r1.json();
        const razaoSocial = String(d1?.razao_social || "").trim();
        if (razaoSocial) {
          return res.status(200).json({
            ok: true,
            cnpj: formatCnpj(digits),
            razaoSocial,
            nomeFantasia: String(d1?.nome_fantasia || "").trim(),
            cidade: String(d1?.municipio || "").trim(),
            uf: String(d1?.uf || "").trim(),
          });
        }
      }
    } catch {
      // Fallback to publica.cnpj.ws
    }

    // 2. Fallback: publica.cnpj.ws
    try {
      const r2 = await fetchWithTimeout(`https://publica.cnpj.ws/cnpj/${digits}`);
      if (r2.ok) {
        const d2 = await r2.json();
        const razaoSocial = String(d2?.razao_social || "").trim();
        if (razaoSocial) {
          return res.status(200).json({
            ok: true,
            cnpj: formatCnpj(digits),
            razaoSocial,
            nomeFantasia: String(d2?.estabelecimento?.nome_fantasia || "").trim(),
            cidade: String(d2?.estabelecimento?.cidade?.nome || "").trim(),
            uf: String(d2?.estabelecimento?.estado?.sigla || "").trim(),
          });
        }
      }
    } catch {
      // Handled below
    }

    return res.status(404).json({ error: "CNPJ não encontrado na consulta pública." });
  } catch (error) {
    console.error("CNPJ lookup error:", error);
    return res.status(500).json({ error: "Erro ao consultar CNPJ." });
  }
}
