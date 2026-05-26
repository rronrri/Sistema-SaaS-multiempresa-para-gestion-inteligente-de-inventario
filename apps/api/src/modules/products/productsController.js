import { can } from "../../domain/permissions.js";
import { getRequestContext, readJson } from "../../http/request.js";
import { sendJson } from "../../http/response.js";
import { query } from "../../db/pool.js";
import { getTenantSchema, qname } from "../../db/tenantSchema.js";
import { cacheGetJson, cacheSetJson, deleteKeys, recordEvent } from "../../cache/redisClient.js";

export async function listProducts(req, res) {
  const context = getRequestContext(req);
  const schemaName = await getTenantSchema(context.tenantId);
  if (!schemaName) return sendJson(res, 404, { error: "TENANT_NOT_FOUND", message: "Tenant no encontrado." });

  const cacheKey = `cache:${context.tenantId}:products`;
  const cached = await cacheGetJson(cacheKey);
  if (cached) return sendJson(res, 200, { products: cached, source: "redis-cache" });

  const result = await query(`
    SELECT
      products.id::text,
      products.sku,
      products.name,
      products.category,
      products.unit,
      products.reorder_point AS "reorderPoint",
      COALESCE(SUM(inventory.quantity_on_hand), 0)::int AS stock
    FROM ${qname(schemaName, "products")} products
    LEFT JOIN ${qname(schemaName, "inventory_items")} inventory ON inventory.product_id = products.id
    WHERE products.status = 'active'
    GROUP BY products.id
    ORDER BY products.name
  `);

  const products = result.rows;
  await cacheSetJson(cacheKey, products);

  sendJson(res, 200, { products });
}

export async function createProduct(req, res) {
  const context = getRequestContext(req);
  const schemaName = await getTenantSchema(context.tenantId);
  if (!schemaName) return sendJson(res, 404, { error: "TENANT_NOT_FOUND", message: "Tenant no encontrado." });
  if (!can(context.role, "catalog:write")) return sendJson(res, 403, { error: "FORBIDDEN", message: "Este rol no puede crear productos." });

  const body = await readJson(req);
  if (!body) return sendJson(res, 400, { error: "INVALID_JSON", message: "JSON invalido." });

  const required = ["sku", "name", "category", "unit", "reorderPoint"];
  const missing = required.filter((field) => body[field] === undefined || body[field] === "");
  if (missing.length) return sendJson(res, 400, { error: "VALIDATION_ERROR", message: `Faltan campos: ${missing.join(", ")}` });

  try {
    const result = await query(`
      INSERT INTO ${qname(schemaName, "products")} (sku, name, category, unit, reorder_point)
      VALUES ($1, $2, $3, $4, $5)
      RETURNING id::text, sku, name, category, unit, reorder_point AS "reorderPoint", 0 AS stock
    `, [
      String(body.sku).trim(),
      String(body.name).trim(),
      String(body.category).trim(),
      String(body.unit).trim(),
      Number(body.reorderPoint)
    ]);

    const product = result.rows[0];
    await query(`
      INSERT INTO public.audit_events (tenant_id, role, action, entity_type, entity_id, detail)
      VALUES ($1, $2, 'PRODUCT_CREATED', 'product', $3, $4)
    `, [context.tenantId, context.role, product.id, product.name]);
    await deleteKeys(`cache:${context.tenantId}:*`);
    await recordEvent({ type: "product_created", tenantId: context.tenantId, detail: product.name });

    sendJson(res, 201, { product });
  } catch (error) {
    if (error.code === "23505") {
      return sendJson(res, 409, { error: "SKU_EXISTS", message: "Ese SKU ya existe dentro de este tenant." });
    }
    throw error;
  }
}

export async function deleteProduct(req, res, productId) {
  const context = getRequestContext(req);
  const schemaName = await getTenantSchema(context.tenantId);
  if (!schemaName) return sendJson(res, 404, { error: "TENANT_NOT_FOUND", message: "Tenant no encontrado." });
  if (!can(context.role, "catalog:write")) return sendJson(res, 403, { error: "FORBIDDEN", message: "Este rol no puede eliminar productos." });

  const productResult = await query(`
    SELECT id::text, sku, name, status
    FROM ${qname(schemaName, "products")}
    WHERE id = $1 AND status = 'active'
  `, [productId]);

  if (!productResult.rows[0]) {
    return sendJson(res, 404, { error: "PRODUCT_NOT_FOUND", message: "Producto no encontrado en el catalogo activo." });
  }

  const stockResult = await query(`
    SELECT COALESCE(SUM(quantity_on_hand), 0)::int AS total
    FROM ${qname(schemaName, "inventory_items")}
    WHERE product_id = $1
  `, [productId]);

  const total = stockResult.rows[0]?.total || 0;
  if (total > 0) {
    return sendJson(res, 409, {
      error: "PRODUCT_HAS_STOCK",
      message: "No se puede eliminar un producto con existencias. Primero deja el stock en cero."
    });
  }

  const result = await query(`
    UPDATE ${qname(schemaName, "products")}
    SET status = 'deleted'
    WHERE id = $1
    RETURNING id::text, sku, name
  `, [productId]);

  await query(`
    INSERT INTO public.audit_events (tenant_id, role, action, entity_type, entity_id, detail)
    VALUES ($1, $2, 'PRODUCT_DELETED', 'product', $3, $4)
  `, [context.tenantId, context.role, productId, result.rows[0].name]);
  await deleteKeys(`cache:${context.tenantId}:*`);
  await recordEvent({ type: "product_deleted", tenantId: context.tenantId, detail: result.rows[0].name });

  sendJson(res, 200, { deleted: result.rows[0] });
}
