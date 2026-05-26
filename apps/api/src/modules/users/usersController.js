import { can } from "../../domain/permissions.js";
import { query, withTransaction } from "../../db/pool.js";
import { getRequestContext, readJson } from "../../http/request.js";
import { sendJson } from "../../http/response.js";

export async function listUsers(req, res) {
  const context = getRequestContext(req);
  if (!can(context.role, "tenant:admin")) {
    return sendJson(res, 403, { error: "FORBIDDEN", message: "Solo ADMIN puede administrar usuarios." });
  }

  const result = await query(`
    SELECT
      users.id::text,
      users.email,
      users.name,
      users.status,
      memberships.role,
      memberships.tenant_id AS "tenantId"
    FROM public.memberships memberships
    JOIN public.users users ON users.id = memberships.user_id
    WHERE memberships.tenant_id = $1
      AND memberships.role <> 'OWNER'
    ORDER BY users.name
  `, [context.tenantId]);

  sendJson(res, 200, { users: result.rows });
}

export async function createUser(req, res) {
  const context = getRequestContext(req);
  if (!can(context.role, "tenant:admin")) {
    return sendJson(res, 403, { error: "FORBIDDEN", message: "Solo ADMIN puede crear usuarios." });
  }

  const body = await readJson(req);
  if (!body) return sendJson(res, 400, { error: "INVALID_JSON", message: "JSON invalido." });

  const email = String(body.email || "").trim().toLowerCase();
  const name = String(body.name || "").trim();
  const password = String(body.password || "demo123").trim();
  const role = String(body.role || "").trim().toUpperCase();
  const validRoles = ["ADMIN", "MANAGER", "OPERATOR", "VIEWER"];

  if (!email || !name || !role) {
    return sendJson(res, 400, { error: "VALIDATION_ERROR", message: "Nombre, email y rol son obligatorios." });
  }
  if (!validRoles.includes(role)) {
    return sendJson(res, 400, {
      error: "INVALID_ROLE",
      message: "Rol invalido. El panel Admin no puede crear usuarios OWNER."
    });
  }

  const created = await withTransaction(async (client) => {
    const userResult = await client.query(`
      INSERT INTO public.users (email, name, password)
      VALUES ($1, $2, $3)
      ON CONFLICT (email) DO UPDATE SET name = EXCLUDED.name
      RETURNING id::text, email, name, status
    `, [email, name, password]);

    const user = userResult.rows[0];
    await client.query(`
      INSERT INTO public.memberships (tenant_id, user_id, role)
      VALUES ($1, $2, $3)
      ON CONFLICT (tenant_id, user_id) DO UPDATE SET role = EXCLUDED.role, status = 'active'
    `, [context.tenantId, user.id, role]);

    return { ...user, role, tenantId: context.tenantId };
  });

  sendJson(res, 201, { user: created });
}

export async function deleteUser(req, res, userId) {
  const context = getRequestContext(req);
  if (!can(context.role, "tenant:admin")) {
    return sendJson(res, 403, { error: "FORBIDDEN", message: "Solo ADMIN puede eliminar usuarios." });
  }

  if (!userId) {
    return sendJson(res, 400, { error: "VALIDATION_ERROR", message: "El id del usuario es obligatorio." });
  }

  if (context.userId === userId) {
    return sendJson(res, 409, {
      error: "SELF_DELETE_BLOCKED",
      message: "No puedes eliminar tu propia cuenta admin."
    });
  }

  const adminCount = await query(`
    SELECT count(*)::int AS total
    FROM public.memberships
    WHERE tenant_id = $1 AND role = 'ADMIN' AND status = 'active'
  `, [context.tenantId]);

  const target = await query(`
    SELECT users.email, memberships.role
    FROM public.memberships memberships
    JOIN public.users users ON users.id = memberships.user_id
    WHERE memberships.tenant_id = $1 AND memberships.user_id = $2
  `, [context.tenantId, userId]);

  if (!target.rows[0]) {
    return sendJson(res, 404, { error: "USER_NOT_FOUND", message: "El usuario no existe dentro de esta empresa." });
  }

  if (target.rows[0].role === "OWNER") {
    return sendJson(res, 409, { error: "OWNER_PROTECTED", message: "No se puede eliminar el OWNER desde el panel Admin." });
  }

  if (target.rows[0].role === "ADMIN" && adminCount.rows[0].total <= 1) {
    return sendJson(res, 409, { error: "LAST_ADMIN", message: "No se puede eliminar el ultimo ADMIN de la empresa." });
  }

  await query(`
    DELETE FROM public.memberships
    WHERE tenant_id = $1 AND user_id = $2
  `, [context.tenantId, userId]);

  sendJson(res, 200, {
    deleted: {
      id: userId,
      tenantId: context.tenantId,
      email: target.rows[0].email
    }
  });
}
