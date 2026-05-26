import { can } from "../../domain/permissions.js";
import { withTransaction, query } from "../../db/pool.js";
import { getTenantSchema, qname } from "../../db/tenantSchema.js";
import { getRequestContext, readJson } from "../../http/request.js";
import { sendJson } from "../../http/response.js";
import { cacheGetJson, cacheSetJson, deleteKeys, recordEvent } from "../../cache/redisClient.js";

export async function getInventory(req, res) {
  const context = getRequestContext(req);
  const schemaName = await getTenantSchema(context.tenantId);
  if (!schemaName) return sendJson(res, 404, { error: "TENANT_NOT_FOUND", message: "Tenant no encontrado." });

  const cacheKey = `cache:${context.tenantId}:inventory`;
  const cached = await cacheGetJson(cacheKey);
  if (cached) return sendJson(res, 200, { inventory: cached, source: "redis-cache" });

  const result = await query(`
    SELECT
      inventory.product_id::text AS "productId",
      inventory.warehouse_id::text AS "warehouseId",
      products.sku,
      products.name AS "productName",
      warehouses.name AS "warehouseName",
      inventory.quantity_on_hand AS quantity,
      inventory.reorder_point AS "reorderPoint"
    FROM ${qname(schemaName, "inventory_items")} inventory
    JOIN ${qname(schemaName, "products")} products ON products.id = inventory.product_id
    JOIN ${qname(schemaName, "warehouses")} warehouses ON warehouses.id = inventory.warehouse_id
    ORDER BY products.name, warehouses.name
  `);

  const inventory = result.rows;
  await cacheSetJson(cacheKey, inventory);

  sendJson(res, 200, { inventory });
}

export async function listMovements(req, res) {
  const context = getRequestContext(req);
  const schemaName = await getTenantSchema(context.tenantId);
  if (!schemaName) return sendJson(res, 404, { error: "TENANT_NOT_FOUND", message: "Tenant no encontrado." });

  const result = await query(`
    SELECT
      id::text,
      product_id::text AS "productId",
      warehouse_id::text AS "warehouseId",
      type,
      quantity,
      reason,
      created_by_role AS by,
      created_at AS at
    FROM ${qname(schemaName, "stock_movements")}
    ORDER BY created_at DESC
  `);
  sendJson(res, 200, { movements: result.rows });
}

export async function createMovement(req, res) {
  const context = getRequestContext(req);
  const schemaName = await getTenantSchema(context.tenantId);
  if (!schemaName) return sendJson(res, 404, { error: "TENANT_NOT_FOUND", message: "Tenant no encontrado." });
  if (!can(context.role, "inventory:write")) return sendJson(res, 403, { error: "FORBIDDEN", message: "Este rol no puede registrar movimientos." });

  const body = await readJson(req);
  if (!body) return sendJson(res, 400, { error: "INVALID_JSON", message: "JSON invalido." });

  const required = ["productId", "warehouseId", "type", "quantity", "reason"];
  const missing = required.filter((field) => body[field] === undefined || body[field] === "");
  if (missing.length) return sendJson(res, 400, { error: "VALIDATION_ERROR", message: `Faltan campos: ${missing.join(", ")}` });

  const quantity = Number(body.quantity);
  const sign = ["SALE", "ADJUSTMENT_OUT"].includes(body.type) ? -1 : 1;

  const movement = await withTransaction(async (client) => {
    const inventoryResult = await client.query(`
      SELECT quantity_on_hand
      FROM ${qname(schemaName, "inventory_items")}
      WHERE product_id = $1 AND warehouse_id = $2
      FOR UPDATE
    `, [body.productId, body.warehouseId]);

    if (!inventoryResult.rows[0]) {
      const refs = await client.query(`
        SELECT
          EXISTS(SELECT 1 FROM ${qname(schemaName, "products")} WHERE id = $1) AS product_exists,
          EXISTS(SELECT 1 FROM ${qname(schemaName, "warehouses")} WHERE id = $2) AS warehouse_exists
      `, [body.productId, body.warehouseId]);
      if (!refs.rows[0].product_exists || !refs.rows[0].warehouse_exists) {
        return { error: { status: 404, code: "REFERENCE_NOT_FOUND", message: "Producto o bodega no existe en este tenant." } };
      }
      await client.query(`
        INSERT INTO ${qname(schemaName, "inventory_items")} (product_id, warehouse_id, quantity_on_hand)
        VALUES ($1, $2, 0)
      `, [body.productId, body.warehouseId]);
    }

    const currentQuantity = inventoryResult.rows[0]?.quantity_on_hand || 0;
    const nextQuantity = currentQuantity + sign * quantity;
    if (nextQuantity < 0) {
      return { error: { status: 409, code: "STOCK_CONFLICT", message: "No hay stock suficiente para registrar esta salida." } };
    }

    await client.query(`
      UPDATE ${qname(schemaName, "inventory_items")}
      SET quantity_on_hand = $3, updated_at = now()
      WHERE product_id = $1 AND warehouse_id = $2
    `, [body.productId, body.warehouseId, nextQuantity]);

    const movementResult = await client.query(`
      INSERT INTO ${qname(schemaName, "stock_movements")} (product_id, warehouse_id, type, quantity, reason, created_by_role)
      VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING id::text, product_id::text AS "productId", warehouse_id::text AS "warehouseId", type, quantity, reason, created_by_role AS by, created_at AS at
    `, [body.productId, body.warehouseId, body.type, quantity, String(body.reason).trim(), context.role]);

    await client.query(`
      INSERT INTO public.audit_events (tenant_id, role, action, entity_type, entity_id, detail)
      VALUES ($1, $2, 'STOCK_MOVEMENT_CREATED', 'stock_movement', $3, $4)
    `, [context.tenantId, context.role, movementResult.rows[0].id, `${body.type} ${quantity}`]);

    return movementResult.rows[0];
  });

  if (movement.error) {
    return sendJson(res, movement.error.status, { error: movement.error.code, message: movement.error.message });
  }

  await deleteKeys(`cache:${context.tenantId}:*`);
  await recordEvent({ type: "stock_movement_created", tenantId: context.tenantId, detail: `${movement.type} ${movement.quantity}` });

  sendJson(res, 201, { movement });
}
