import { getTenantSchema, qname } from "../../db/tenantSchema.js";
import { query } from "../../db/pool.js";
import { getRequestContext } from "../../http/request.js";
import { sendJson } from "../../http/response.js";

export async function listWarehouses(req, res) {
  const context = getRequestContext(req);
  const schemaName = await getTenantSchema(context.tenantId);
  if (!schemaName) return sendJson(res, 404, { error: "TENANT_NOT_FOUND", message: "Tenant no encontrado." });

  const result = await query(`
    SELECT id::text, name, address, status
    FROM ${qname(schemaName, "warehouses")}
    ORDER BY name
  `);

  sendJson(res, 200, { warehouses: result.rows });
}
