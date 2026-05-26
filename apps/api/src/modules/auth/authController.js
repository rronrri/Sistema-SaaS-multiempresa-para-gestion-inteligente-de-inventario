import { query } from "../../db/pool.js";
import { readJson } from "../../http/request.js";
import { sendJson } from "../../http/response.js";

export async function login(req, res) {
  const body = await readJson(req);
  if (!body) return sendJson(res, 400, { error: "INVALID_JSON", message: "JSON invalido." });

  const email = String(body.email || "").trim().toLowerCase();
  const password = String(body.password || "");

  const result = await query(`
    SELECT id::text, email, name, status
    FROM public.users
    WHERE email = $1 AND password = $2 AND status = 'active'
  `, [email, password]);

  const user = result.rows[0];
  if (!user) {
    return sendJson(res, 401, { error: "INVALID_CREDENTIALS", message: "Email o password incorrectos." });
  }

  const memberships = await query(`
    SELECT
      memberships.tenant_id AS "tenantId",
      tenants.name AS "tenantName",
      memberships.role
    FROM public.memberships memberships
    JOIN public.tenants tenants ON tenants.id = memberships.tenant_id
    WHERE memberships.user_id = $1 AND memberships.status = 'active' AND tenants.status = 'active'
    ORDER BY tenants.name
  `, [user.id]);

  sendJson(res, 200, { user, memberships: memberships.rows });
}
