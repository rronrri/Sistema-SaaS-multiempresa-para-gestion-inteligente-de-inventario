import { can } from "../../domain/permissions.js";
import { query } from "../../db/pool.js";
import { getRequestContext } from "../../http/request.js";
import { sendJson } from "../../http/response.js";

export async function listAuditEvents(req, res) {
  const context = getRequestContext(req);
  if (!can(context.role, "audit:read")) return sendJson(res, 403, { error: "FORBIDDEN", message: "Este rol no puede ver auditoria." });

  const result = await query(`
    SELECT
      id::text,
      action,
      detail,
      role,
      tenant_id AS "tenantId",
      created_at AS at
    FROM public.audit_events
    WHERE tenant_id = $1
    ORDER BY created_at DESC
    LIMIT 100
  `, [context.tenantId]);

  sendJson(res, 200, { audit: result.rows });
}
