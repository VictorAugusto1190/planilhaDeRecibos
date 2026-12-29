import {
  ensureSchemaAndSeed,
  getSql,
  hashPassword,
  setSessionCookie,
} from "./_db.js";

export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Método não permitido." });
  }

  try {
    const body = typeof req.body === "string" ? JSON.parse(req.body || "{}") : (req.body || {});
    const username = String(body.username || "").trim().toLowerCase();
    const password = String(body.password || "");

    if (!username || !password) {
      return res.status(400).json({ error: "Informe usuário e senha." });
    }

    const sql = getSql();
    await ensureSchemaAndSeed(sql);

    const rows = await sql`
      SELECT username, role, password_hash, data, updated_at
      FROM app_stores
      WHERE username = ${username}
      LIMIT 1
    `;

    if (!rows.length || rows[0].password_hash !== hashPassword(password)) {
      return res.status(401).json({ error: "Usuário ou senha inválidos." });
    }

    setSessionCookie(res, rows[0].username);
    return res.status(200).json({
      ok: true,
      username: rows[0].username,
      role: rows[0].role || "user",
      data: rows[0].data,
      updatedAt: rows[0].updated_at,
    });
  } catch (error) {
    console.error("Login error:", error);
    return res.status(500).json({ error: "Erro ao conectar ao banco de dados." });
  }
}
