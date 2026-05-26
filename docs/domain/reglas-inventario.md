# Inventory domain rules

## Core rules

1. Stock is changed only through stock movements.
2. Stock movements are immutable.
3. A product SKU is unique inside a tenant.
4. Inventory is unique by product and warehouse.
5. Negative stock is blocked unless the tenant has an explicit setting allowing it.
6. Receiving a purchase order creates stock movement records.
7. Adjustments require a reason and audit event.
8. Transfers create paired outbound and inbound movement records.
9. Un producto solo puede eliminarse del catalogo cuando su stock total es cero.
10. La eliminacion de producto es logica (`status = deleted`) para conservar referencias historicas.

## Movement types

- `RECEIPT`: stock enters a warehouse.
- `SALE`: stock leaves due to sale or fulfillment.
- `ADJUSTMENT_IN`: manual positive correction.
- `ADJUSTMENT_OUT`: manual negative correction.
- `TRANSFER_OUT`: stock leaves source warehouse.
- `TRANSFER_IN`: stock enters destination warehouse.

## Audit requirements

Every stock movement must record:

- Tenant.
- User.
- Product.
- Warehouse.
- Movement type.
- Quantity.
- Reason or reference.
- Timestamp.
