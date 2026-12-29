import {
  ensureSchemaAndSeed,
  getAuthenticatedUser,
  getSql,
} from "./_db.js";

export default async function handler(req, res) {
  const username = getAuthenticatedUser(req);
  if (!username) {
    return res.status(401).json({ error: "Sessão expirada ou não autenticada." });
  }

  try {
    const sql = getSql();
    await ensureSchemaAndSeed(sql);

    if (req.method === "GET") {
      const rows = await sql`
        SELECT username, role, data, updated_at
        FROM app_stores
        WHERE username = ${username}
        LIMIT 1
      `;
      if (!rows.length) {
        return res.status(404).json({ error: "Banco de dados do usuário não encontrado." });
      }
      return res.status(200).json({
        ok: true,
        username: rows[0].username,
        role: rows[0].role || "user",
        data: rows[0].data,
        updatedAt: rows[0].updated_at,
      });
    }

    if (req.method === "PUT") {
      const body = typeof req.body === "string" ? JSON.parse(req.body || "{}") : (req.body || {});
      const data = body?.data;
      if (!data || !Array.isArray(data.people) || !data.shifts || typeof data.shifts !== "object" || !Array.isArray(data.receipts)) {
        return res.status(400).json({ error: "Estrutura de dados inválida." });
      }

      const force = Boolean(body?.force);
      const expectedUpdatedAt = body?.expectedUpdatedAt ? String(body.expectedUpdatedAt) : "";
      if (!force && expectedUpdatedAt) {
        const currentRows = await sql`
          SELECT data, updated_at
          FROM app_stores
          WHERE username = ${username}
          LIMIT 1
        `;
        if (!currentRows.length) {
          return res.status(404).json({ error: "Usuário não encontrado." });
        }
        const currentMs = new Date(currentRows[0].updated_at).getTime();
        const expectedDate = new Date(expectedUpdatedAt);
        const expectedMs = expectedDate.getTime();
        if (!Number.isNaN(expectedMs) && currentMs !== expectedMs) {
          return res.status(409).json({
            error: "Conflito: outro navegador ou aba salvou alterações mais recentes.",
            serverUpdatedAt: currentRows[0].updated_at,
            serverData: currentRows[0].data,
          });
        }
      }

      const updated = await sql`
        UPDATE app_stores
        SET data = ${JSON.stringify(data)}::jsonb, updated_at = NOW()
        WHERE username = ${username}
        RETURNING updated_at
      `;
      if (!updated.length) {
        return res.status(404).json({ error: "Usuário não encontrado." });
      }
      const reason = String(body?.reason || "auto").slice(0, 64);
      await sql`
        INSERT INTO app_store_history (username, data, reason)
        VALUES (${username}, ${JSON.stringify(data)}::jsonb, ${reason})
      `;
      await sql`
        DELETE FROM app_store_history
        WHERE username = ${username}
          AND id NOT IN (
            SELECT id FROM app_store_history
            WHERE username = ${username}
            ORDER BY created_at DESC, id DESC
            LIMIT 30
          )
      `;
      return res.status(200).json({ ok: true, updatedAt: updated[0].updated_at });
    }

    res.setHeader("Allow", "GET, PUT");
    return res.status(405).json({ error: "Método não permitido." });
  } catch (error) {
    console.error("Store API error:", error);
    return res.status(500).json({ error: "Erro ao acessar o banco de dados." });
  }
}
