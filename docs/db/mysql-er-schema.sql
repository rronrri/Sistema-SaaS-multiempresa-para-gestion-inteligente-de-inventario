-- InventoryFlow - Modelo ER en MySQL
-- Uso recomendado: importar este archivo en MySQL Workbench, DBeaver, DrawSQL,
-- dbdiagram.io o cualquier herramienta que genere diagramas entidad-relacion.
--
-- Nota: la aplicacion actual usa PostgreSQL con schema por tenant. MySQL no
-- maneja schemas de la misma forma, asi que este archivo representa el modelo
-- como tablas relacionales con tenant_id explicito para facilitar el diagrama.

CREATE DATABASE IF NOT EXISTS inventoryflow_er
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE inventoryflow_er;

CREATE TABLE tenants (
  id VARCHAR(80) PRIMARY KEY,
  name VARCHAR(160) NOT NULL,
  slug VARCHAR(120) NOT NULL UNIQUE,
  plan VARCHAR(40) NOT NULL DEFAULT 'business',
  status VARCHAR(30) NOT NULL DEFAULT 'active',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE users (
  id CHAR(36) PRIMARY KEY,
  email VARCHAR(180) NOT NULL UNIQUE,
  name VARCHAR(160) NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  status VARCHAR(30) NOT NULL DEFAULT 'active',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE memberships (
  id CHAR(36) PRIMARY KEY,
  tenant_id VARCHAR(80) NOT NULL,
  user_id CHAR(36) NOT NULL,
  role ENUM('OWNER', 'ADMIN', 'MANAGER', 'OPERATOR', 'VIEWER') NOT NULL,
  status VARCHAR(30) NOT NULL DEFAULT 'active',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uq_membership_tenant_user (tenant_id, user_id),
  KEY idx_memberships_user (user_id),
  CONSTRAINT fk_memberships_tenant
    FOREIGN KEY (tenant_id) REFERENCES tenants(id)
    ON DELETE CASCADE,
  CONSTRAINT fk_memberships_user
    FOREIGN KEY (user_id) REFERENCES users(id)
    ON DELETE CASCADE
);

CREATE TABLE warehouses (
  id CHAR(36) PRIMARY KEY,
  tenant_id VARCHAR(80) NOT NULL,
  name VARCHAR(160) NOT NULL,
  address VARCHAR(255),
  status VARCHAR(30) NOT NULL DEFAULT 'active',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uq_warehouses_tenant_name (tenant_id, name),
  CONSTRAINT fk_warehouses_tenant
    FOREIGN KEY (tenant_id) REFERENCES tenants(id)
    ON DELETE CASCADE
);

CREATE TABLE products (
  id CHAR(36) PRIMARY KEY,
  tenant_id VARCHAR(80) NOT NULL,
  sku VARCHAR(60) NOT NULL,
  name VARCHAR(180) NOT NULL,
  category VARCHAR(100) NOT NULL,
  unit VARCHAR(40) NOT NULL,
  reorder_point INT NOT NULL DEFAULT 0,
  status VARCHAR(30) NOT NULL DEFAULT 'active',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uq_products_tenant_sku (tenant_id, sku),
  CONSTRAINT fk_products_tenant
    FOREIGN KEY (tenant_id) REFERENCES tenants(id)
    ON DELETE CASCADE
);

CREATE TABLE inventory_items (
  id CHAR(36) PRIMARY KEY,
  tenant_id VARCHAR(80) NOT NULL,
  product_id CHAR(36) NOT NULL,
  warehouse_id CHAR(36) NOT NULL,
  quantity_on_hand INT NOT NULL DEFAULT 0,
  reorder_point INT NOT NULL DEFAULT 0,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
    ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uq_inventory_product_warehouse (product_id, warehouse_id),
  KEY idx_inventory_tenant (tenant_id),
  KEY idx_inventory_warehouse (warehouse_id),
  CONSTRAINT fk_inventory_tenant
    FOREIGN KEY (tenant_id) REFERENCES tenants(id)
    ON DELETE CASCADE,
  CONSTRAINT fk_inventory_product
    FOREIGN KEY (product_id) REFERENCES products(id)
    ON DELETE RESTRICT,
  CONSTRAINT fk_inventory_warehouse
    FOREIGN KEY (warehouse_id) REFERENCES warehouses(id)
    ON DELETE RESTRICT,
  CONSTRAINT chk_inventory_non_negative
    CHECK (quantity_on_hand >= 0)
);

CREATE TABLE stock_movements (
  id CHAR(36) PRIMARY KEY,
  tenant_id VARCHAR(80) NOT NULL,
  product_id CHAR(36) NOT NULL,
  warehouse_id CHAR(36) NOT NULL,
  type ENUM(
    'RECEIPT',
    'SALE',
    'ADJUSTMENT_IN',
    'ADJUSTMENT_OUT',
    'TRANSFER_IN',
    'TRANSFER_OUT'
  ) NOT NULL,
  quantity INT NOT NULL,
  reason VARCHAR(255) NOT NULL,
  created_by_user_id CHAR(36),
  created_by_role ENUM('OWNER', 'ADMIN', 'MANAGER', 'OPERATOR', 'VIEWER') NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  KEY idx_stock_movements_tenant_created (tenant_id, created_at),
  KEY idx_stock_movements_product (product_id),
  KEY idx_stock_movements_warehouse (warehouse_id),
  KEY idx_stock_movements_user (created_by_user_id),
  CONSTRAINT fk_stock_movements_tenant
    FOREIGN KEY (tenant_id) REFERENCES tenants(id)
    ON DELETE CASCADE,
  CONSTRAINT fk_stock_movements_product
    FOREIGN KEY (product_id) REFERENCES products(id)
    ON DELETE RESTRICT,
  CONSTRAINT fk_stock_movements_warehouse
    FOREIGN KEY (warehouse_id) REFERENCES warehouses(id)
    ON DELETE RESTRICT,
  CONSTRAINT fk_stock_movements_user
    FOREIGN KEY (created_by_user_id) REFERENCES users(id)
    ON DELETE SET NULL,
  CONSTRAINT chk_stock_movement_quantity
    CHECK (quantity > 0)
);

CREATE TABLE audit_events (
  id CHAR(36) PRIMARY KEY,
  tenant_id VARCHAR(80) NOT NULL,
  user_id CHAR(36),
  role ENUM('OWNER', 'ADMIN', 'MANAGER', 'OPERATOR', 'VIEWER') NOT NULL,
  action VARCHAR(80) NOT NULL,
  entity_type VARCHAR(80) NOT NULL,
  entity_id VARCHAR(80),
  detail VARCHAR(255),
  metadata JSON,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  KEY idx_audit_tenant_created (tenant_id, created_at),
  KEY idx_audit_user (user_id),
  CONSTRAINT fk_audit_tenant
    FOREIGN KEY (tenant_id) REFERENCES tenants(id)
    ON DELETE CASCADE,
  CONSTRAINT fk_audit_user
    FOREIGN KEY (user_id) REFERENCES users(id)
    ON DELETE SET NULL
);

-- Datos de referencia opcionales para que el diagrama muestre el flujo base.
INSERT INTO tenants (id, name, slug, plan, status)
VALUES
  ('tenant-norte', 'Distribuidora Norte', 'distribuidora-norte', 'business', 'active'),
  ('tenant-sur', 'Clinica Sur', 'clinica-sur', 'business', 'active');

INSERT INTO users (id, email, name, password_hash, status)
VALUES
  ('00000000-0000-0000-0000-000000000001', 'owner@inventoryflow.dev', 'Owner Demo', 'demo-password-hash', 'active'),
  ('00000000-0000-0000-0000-000000000002', 'admin.distribuidora-norte@inventoryflow.dev', 'Admin Distribuidora Norte', 'demo-password-hash', 'active'),
  ('00000000-0000-0000-0000-000000000003', 'admin.clinica-sur@inventoryflow.dev', 'Admin Clinica Sur', 'demo-password-hash', 'active');

INSERT INTO memberships (id, tenant_id, user_id, role, status)
VALUES
  ('10000000-0000-0000-0000-000000000001', 'tenant-norte', '00000000-0000-0000-0000-000000000001', 'OWNER', 'active'),
  ('10000000-0000-0000-0000-000000000002', 'tenant-norte', '00000000-0000-0000-0000-000000000002', 'ADMIN', 'active'),
  ('10000000-0000-0000-0000-000000000003', 'tenant-sur', '00000000-0000-0000-0000-000000000001', 'OWNER', 'active'),
  ('10000000-0000-0000-0000-000000000004', 'tenant-sur', '00000000-0000-0000-0000-000000000003', 'ADMIN', 'active');
