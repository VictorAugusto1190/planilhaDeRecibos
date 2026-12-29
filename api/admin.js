import {
  buildTemplateStore,
  ensureSchemaAndSeed,
  getAuthenticatedUser,
  getSql,
  hashPassword,
} from "./_db.js";

function formatPayerLine(cessionario, cnpj) {
  const cleanName = String(cessionario || "").trim();
  const cleanCnpj = String(cnpj || "").trim();
  if (cleanName && cleanCnpj) return `${cleanName} · CNPJ ${cleanCnpj}`;
  if (cleanName) return cleanName;
  if (cleanCnpj) return `CNPJ ${cleanCnpj}`;
  return "";
}

export default async function handler(req, res) {
  const caller = getAuthenticatedUser(req);
  if (!caller) {
    return res.status(401).json({ error: "Sessão expirada ou não autenticada." });
  }

  try {
    const sql = getSql();
    await ensureSchemaAndSeed(sql);

    const callerRows = await sql`
      SELECT username, role
      FROM app_stores
      WHERE username = ${caller}
      LIMIT 1
    `;
    if (!callerRows.length || callerRows[0].role !== "adm") {
      return res.status(403).json({ error: "Acesso restrito ao administrador." });
    }

    if (req.method === "GET") {
      const rows = await sql`
        SELECT
          username,
          role,
          updated_at,
          jsonb_array_length(COALESCE(data->'people', '[]'::jsonb)) AS people_count,
          jsonb_array_length(COALESCE(data->'receipts', '[]'::jsonb)) AS receipts_count,
          data->'settings' AS settings
        FROM app_stores
        ORDER BY CASE WHEN role = 'adm' THEN 0 ELSE 1 END, username ASC
      `;
      return res.status(200).json({
        ok: true,
        users: rows.map((row) => ({
          username: row.username,
          role: row.role || "user",
          updatedAt: row.updated_at,
          peopleCount: Number(row.people_count || 0),
          receiptsCount: Number(row.receipts_count || 0),
          payer: row.settings?.payer || "",
          city: row.settings?.city || "",
          clubName: row.settings?.clubName || "",
          enterprise: row.settings?.enterprise || "",
          cnpj: row.settings?.cnpj || "",
        })),
      });
    }

    if (req.method === "POST") {
      const body = typeof req.body === "string" ? JSON.parse(req.body || "{}") : (req.body || {});
      const action = String(body.action || "");
      const targetUser = String(body.username || "").trim().toLowerCase();

      if (!targetUser || !/^[a-z0-9._-]{2,32}$/.test(targetUser)) {
        return res.status(400).json({ error: "Informe um nome de usuário válido (2 a 32 caracteres: letras, números, ponto, - ou _)." });
      }

      if (action === "create") {
        const password = String(body.password || "");
        if (password.length < 3) {
          return res.status(400).json({ error: "A senha deve ter pelo menos 3 caracteres." });
        }
        const existing = await sql`SELECT username FROM app_stores WHERE username = ${targetUser} LIMIT 1`;
        if (existing.length) {
          return res.status(409).json({ error: `O usuário "${targetUser}" já existe.` });
        }

        const cessionario = String(body.cessionario || "").trim();
        const cnpj = String(body.cnpj || "").trim();
        const clubName = String(body.clubName || "").trim();
        const enterprise = String(body.enterprise || "").trim();
        const city = String(body.city || "").trim() || "Pardinho";
        const payer = formatPayerLine(cessionario, cnpj) || enterprise || clubName;
        const seedMode = body.seedMode === "template" ? "template" : "empty";

        const initialData = buildTemplateStore({
          payer,
          city,
          clubName,
          enterprise,
          cnpj,
          empty: seedMode === "empty",
        });

        await sql`
          INSERT INTO app_stores (username, password_hash, role, data)
          VALUES (${targetUser}, ${hashPassword(password)}, ${"user"}, ${JSON.stringify(initialData)}::jsonb)
        `;
        return res.status(201).json({ ok: true, username: targetUser });
      }

      if (action === "update") {
        const existing = await sql`
          SELECT username, role, data
          FROM app_stores
          WHERE username = ${targetUser}
          LIMIT 1
        `;
        if (!existing.length) {
          return res.status(404).json({ error: "Usuário não encontrado." });
        }

        const password = String(body.password || "");
        const cessionario = String(body.cessionario || "").trim();
        const cnpj = String(body.cnpj || "").trim();
        const clubName = String(body.clubName || "").trim();
        const enterprise = String(body.enterprise || "").trim();
        const city = String(body.city || "").trim() || existing[0].data?.settings?.city || "Pardinho";
        const payer = formatPayerLine(cessionario, cnpj) || existing[0].data?.settings?.payer || "";

        const nextData = {
          ...(existing[0].data || {}),
          settings: {
            ...(existing[0].data?.settings || {}),
            payer,
            city,
            clubName,
            enterprise,
            cnpj,
          },
        };

        if (password) {
          if (password.length < 3) {
            return res.status(400).json({ error: "A nova senha deve ter pelo menos 3 caracteres." });
          }
          await sql`
            UPDATE app_stores
            SET password_hash = ${hashPassword(password)},
                data = ${JSON.stringify(nextData)}::jsonb,
                updated_at = NOW()
            WHERE username = ${targetUser}
          `;
        } else {
          await sql`
            UPDATE app_stores
            SET data = ${JSON.stringify(nextData)}::jsonb,
                updated_at = NOW()
            WHERE username = ${targetUser}
          `;
        }
        return res.status(200).json({ ok: true, username: targetUser });
      }

      if (action === "delete") {
        if (targetUser === "adm") {
          return res.status(400).json({ error: "Não é possível excluir o usuário administrador." });
        }
        await sql`DELETE FROM app_stores WHERE username = ${targetUser}`;
        await sql`DELETE FROM app_store_history WHERE username = ${targetUser}`;
        return res.status(200).json({ ok: true, username: targetUser });
      }

      return res.status(400).json({ error: "Ação administrativa inválida." });
    }

    res.setHeader("Allow", "GET, POST");
    return res.status(405).json({ error: "Método não permitido." });
  } catch (error) {
    console.error("Admin API error:", error);
    return res.status(500).json({ error: "Erro no servidor administrativo." });
  }
}
