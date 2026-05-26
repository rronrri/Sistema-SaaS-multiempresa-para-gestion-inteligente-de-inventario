import { query, withTransaction } from "../../db/pool.js";
import { getRequestContext, readJson } from "../../http/request.js";
import { sendJson } from "../../http/response.js";
import { deleteKeys, recordEvent } from "../../cache/redisClient.js";
import { can } from "../../domain/permissions.js";

export async function listTenants(_req, res) {
  const result = await query("SELECT id, name, plan, status FROM public.tenants ORDER BY name");
  const tenants = result.rows;
  sendJson(res, 200, { tenants });
}

export async function resetDemo(_req, res) {
  await deleteKeys("cache:*");
  await recordEvent({ type: "demo_reset", tenantId: "all", detail: "Cache cleared" });
  const result = await query("SELECT id, name, plan, status FROM public.tenants ORDER BY name");
  sendJson(res, 200, { tenants: result.rows });
}

export async function createTenant(req, res) {
  const context = getRequestContext(req);
  if (!can(context.role, "tenant:create")) {
    return sendJson(res, 403, { error: "FORBIDDEN", message: "Solo OWNER puede crear nuevas empresas." });
  }

  const body = await readJson(req);
  if (!body) return sendJson(res, 400, { error: "INVALID_JSON", message: "JSON invalido." });
  if (!body.name) return sendJson(res, 400, { error: "VALIDATION_ERROR", message: "El nombre de la empresa es obligatorio." });

  const name = String(body.name).trim();
  const slug = slugify(name);
  const tenantId = `tenant-${slug}`;
  const schemaName = `tenant_${slug.replaceAll("-", "_")}`;
  const admin = {
    email: `admin.${slug}@inventoryflow.dev`,
    name: `Admin ${name}`,
    password: "demo123"
  };

  try {
    await withTransaction(async (client) => {
      await client.query(
      "INSERT INTO public.tenants (id, name, slug, plan) VALUES ($1, $2, $3, 'business')",
      [tenantId, name, slug]
      );
      await client.query(
      "INSERT INTO public.tenant_schemas (tenant_id, schema_name) VALUES ($1, $2)",
      [tenantId, schemaName]
      );
      await client.query("SELECT public.create_tenant_schema($1)", [schemaName]);
      await client.query(`INSERT INTO "${schemaName}".warehouses (name, address) VALUES ('Bodega principal', 'Principal') ON CONFLICT (name) DO NOTHING`);
      await client.query(`
        INSERT INTO public.users (email, name, password)
        VALUES ($1, $2, $3)
        ON CONFLICT (email) DO UPDATE SET name = EXCLUDED.name, password = EXCLUDED.password, status = 'active'
      `, [admin.email, admin.name, admin.password]);
      await client.query(`
      INSERT INTO public.memberships (tenant_id, user_id, role)
      SELECT $1, id, 'OWNER'
      FROM public.users
      WHERE email = 'owner@inventoryflow.dev'
      ON CONFLICT (tenant_id, user_id) DO NOTHING
    `, [tenantId]);
      await client.query(`
        INSERT INTO public.memberships (tenant_id, user_id, role)
        SELECT $1, id, 'ADMIN'
        FROM public.users
        WHERE email = $2
        ON CONFLICT (tenant_id, user_id) DO UPDATE SET role = 'ADMIN', status = 'active'
      `, [tenantId, admin.email]);
    });

    await recordEvent({ type: "tenant_created", tenantId, detail: name });
    sendJson(res, 201, {
      tenant: { id: tenantId, name, slug, plan: "business", status: "active" },
      admin
    });
  } catch (error) {
    if (error.code === "23505") {
      return sendJson(res, 409, { error: "TENANT_EXISTS", message: "Ya existe una empresa con ese nombre o slug." });
    }
    throw error;
  }
}

export async function deleteTenant(req, res, tenantId) {
  const context = getRequestContext(req);
  if (!can(context.role, "tenant:create")) {
    return sendJson(res, 403, { error: "FORBIDDEN", message: "Solo OWNER puede eliminar empresas." });
  }

  if (!tenantId || context.tenantId !== tenantId) {
    return sendJson(res, 400, {
      error: "TENANT_CONTEXT_MISMATCH",
      message: "Para eliminar una empresa debe estar seleccionada como tenant activo."
    });
  }

  const schemaResult = await query(
    "SELECT schema_name FROM public.tenant_schemas WHERE tenant_id = $1",
    [tenantId]
  );
  const schemaName = schemaResult.rows[0]?.schema_name;
  if (!schemaName) return sendJson(res, 404, { error: "TENANT_NOT_FOUND", message: "Empresa no encontrada." });
  if (!/^[a-z][a-z0-9_]*$/.test(schemaName)) throw new Error("Invalid schema name");

  const tenantResult = await query("SELECT id, name FROM public.tenants WHERE id = $1", [tenantId]);
  if (!tenantResult.rows[0]) return sendJson(res, 404, { error: "TENANT_NOT_FOUND", message: "Empresa no encontrada." });

  await withTransaction(async (client) => {
    await client.query(`DROP SCHEMA IF EXISTS "${schemaName}" CASCADE`);
    await client.query("DELETE FROM public.audit_events WHERE tenant_id = $1", [tenantId]);
    await client.query("DELETE FROM public.memberships WHERE tenant_id = $1", [tenantId]);
    await client.query("DELETE FROM public.tenant_schemas WHERE tenant_id = $1", [tenantId]);
    await client.query("DELETE FROM public.tenants WHERE id = $1", [tenantId]);
  });

  await deleteKeys(`cache:${tenantId}:*`);
  await recordEvent({ type: "tenant_deleted", tenantId, detail: tenantResult.rows[0].name });
  sendJson(res, 200, { deleted: tenantResult.rows[0] });
}

function slugify(value) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40);
}
