import { query } from "./pool.js";

const validSchemaPattern = /^[a-z][a-z0-9_]*$/;

export async function getTenantSchema(tenantId) {
  const result = await query(
    "SELECT tenant_id, schema_name FROM public.tenant_schemas WHERE tenant_id = $1",
    [tenantId]
  );

  const schemaName = result.rows[0]?.schema_name;
  if (!schemaName || !validSchemaPattern.test(schemaName)) return null;
  return schemaName;
}

export function qname(schemaName, tableName) {
  if (!validSchemaPattern.test(schemaName)) throw new Error("Invalid schema name");
  return `"${schemaName}"."${tableName}"`;
}
