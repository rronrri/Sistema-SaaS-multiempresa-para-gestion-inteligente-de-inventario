export function totalStock(inventory, productId) {
  return inventory
    .filter((item) => item.productId === productId)
    .reduce((sum, item) => sum + item.quantity, 0);
}

export function applyMovement(tenant, movement) {
  const sign = ["SALE", "ADJUSTMENT_OUT"].includes(movement.type) ? -1 : 1;
  const inventoryItem = findOrCreateInventory(tenant, movement.productId, movement.warehouseId);
  const nextQuantity = inventoryItem.quantity + sign * movement.quantity;

  if (nextQuantity < 0) {
    return { ok: false, message: "No hay stock suficiente para registrar esta salida." };
  }

  inventoryItem.quantity = nextQuantity;
  tenant.movements.push(movement);
  return { ok: true };
}

export function productName(products, productId) {
  return products.find((item) => item.id === productId)?.name || "Producto eliminado";
}

export function warehouseName(inventory, warehouseId) {
  return inventory.find((item) => item.warehouseId === warehouseId)?.warehouseName || "Bodega eliminada";
}

function findOrCreateInventory(tenant, productId, warehouseId) {
  let item = tenant.inventory.find((record) => record.productId === productId && record.warehouseId === warehouseId);
  if (!item) {
    item = { productId, warehouseId, quantity: 0 };
    tenant.inventory.push(item);
  }
  return item;
}
