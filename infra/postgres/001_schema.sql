CREATE EXTENSION IF NOT EXISTS "pgcrypto";

CREATE TABLE IF NOT EXISTS public.tenants (
  id text PRIMARY KEY,
  name text NOT NULL,
  slug text NOT NULL UNIQUE,
  plan text NOT NULL DEFAULT 'business',
  status text NOT NULL DEFAULT 'active',
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.users (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text NOT NULL UNIQUE,
  name text NOT NULL,
  password text NOT NULL DEFAULT 'demo123',
  status text NOT NULL DEFAULT 'active',
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.users ADD COLUMN IF NOT EXISTS password text NOT NULL DEFAULT 'demo123';

CREATE TABLE IF NOT EXISTS public.memberships (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id text NOT NULL REFERENCES public.tenants(id),
  user_id uuid NOT NULL REFERENCES public.users(id),
  role text NOT NULL CHECK (role IN ('OWNER', 'ADMIN', 'MANAGER', 'OPERATOR', 'VIEWER')),
  status text NOT NULL DEFAULT 'active',
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (tenant_id, user_id)
);

CREATE TABLE IF NOT EXISTS public.tenant_schemas (
  tenant_id text PRIMARY KEY REFERENCES public.tenants(id),
  schema_name text NOT NULL UNIQUE,
  migration_version integer NOT NULL DEFAULT 1
);

CREATE TABLE IF NOT EXISTS public.audit_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id text NOT NULL REFERENCES public.tenants(id),
  role text NOT NULL,
  action text NOT NULL,
  entity_type text NOT NULL,
  entity_id text,
  detail text,
  metadata jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE OR REPLACE FUNCTION public.create_tenant_schema(schema_name text)
RETURNS void AS $$
BEGIN
  EXECUTE format('CREATE SCHEMA IF NOT EXISTS %I', schema_name);

  EXECUTE format($sql$
    CREATE TABLE IF NOT EXISTS %I.products (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      sku text NOT NULL UNIQUE,
      name text NOT NULL,
      category text NOT NULL,
      unit text NOT NULL,
      reorder_point integer NOT NULL DEFAULT 0,
      status text NOT NULL DEFAULT 'active',
      created_at timestamptz NOT NULL DEFAULT now()
    )
  $sql$, schema_name);

  EXECUTE format($sql$
    CREATE TABLE IF NOT EXISTS %I.warehouses (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      name text NOT NULL,
      address text,
      status text NOT NULL DEFAULT 'active',
      created_at timestamptz NOT NULL DEFAULT now(),
      UNIQUE (name)
    )
  $sql$, schema_name);

  EXECUTE format($sql$
    CREATE TABLE IF NOT EXISTS %I.inventory_items (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      product_id uuid NOT NULL REFERENCES %I.products(id),
      warehouse_id uuid NOT NULL REFERENCES %I.warehouses(id),
      quantity_on_hand integer NOT NULL DEFAULT 0,
      reorder_point integer NOT NULL DEFAULT 0,
      updated_at timestamptz NOT NULL DEFAULT now(),
      UNIQUE (product_id, warehouse_id)
    )
  $sql$, schema_name, schema_name, schema_name);

  EXECUTE format($sql$
    CREATE TABLE IF NOT EXISTS %I.stock_movements (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      product_id uuid NOT NULL REFERENCES %I.products(id),
      warehouse_id uuid NOT NULL REFERENCES %I.warehouses(id),
      type text NOT NULL CHECK (type IN ('RECEIPT', 'SALE', 'ADJUSTMENT_IN', 'ADJUSTMENT_OUT', 'TRANSFER_IN', 'TRANSFER_OUT')),
      quantity integer NOT NULL CHECK (quantity > 0),
      reason text NOT NULL,
      created_by_role text NOT NULL,
      created_at timestamptz NOT NULL DEFAULT now()
    )
  $sql$, schema_name, schema_name, schema_name);
END;
$$ LANGUAGE plpgsql;

INSERT INTO public.tenants (id, name, slug, plan)
VALUES
  ('tenant-norte', 'Distribuidora Norte', 'distribuidora-norte', 'business'),
  ('tenant-sur', 'Clinica Sur', 'clinica-sur', 'business')
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.tenant_schemas (tenant_id, schema_name)
VALUES
  ('tenant-norte', 'tenant_norte'),
  ('tenant-sur', 'tenant_sur')
ON CONFLICT (tenant_id) DO NOTHING;

SELECT public.create_tenant_schema('tenant_norte');
SELECT public.create_tenant_schema('tenant_sur');

DELETE FROM tenant_norte.inventory_items
WHERE warehouse_id IN (
  SELECT id FROM (
    SELECT id, row_number() OVER (PARTITION BY name ORDER BY created_at, id) AS rn
    FROM tenant_norte.warehouses
  ) duplicates
  WHERE duplicates.rn > 1
);

DELETE FROM tenant_norte.warehouses
WHERE id IN (
  SELECT id FROM (
    SELECT id, row_number() OVER (PARTITION BY name ORDER BY created_at, id) AS rn
    FROM tenant_norte.warehouses
  ) duplicates
  WHERE duplicates.rn > 1
);

DELETE FROM tenant_sur.inventory_items
WHERE warehouse_id IN (
  SELECT id FROM (
    SELECT id, row_number() OVER (PARTITION BY name ORDER BY created_at, id) AS rn
    FROM tenant_sur.warehouses
  ) duplicates
  WHERE duplicates.rn > 1
);

DELETE FROM tenant_sur.warehouses
WHERE id IN (
  SELECT id FROM (
    SELECT id, row_number() OVER (PARTITION BY name ORDER BY created_at, id) AS rn
    FROM tenant_sur.warehouses
  ) duplicates
  WHERE duplicates.rn > 1
);

CREATE UNIQUE INDEX IF NOT EXISTS tenant_norte_warehouses_name_idx ON tenant_norte.warehouses (name);
CREATE UNIQUE INDEX IF NOT EXISTS tenant_sur_warehouses_name_idx ON tenant_sur.warehouses (name);

INSERT INTO public.users (email, name, password)
VALUES
  ('owner@inventoryflow.dev', 'Owner Demo', 'demo123'),
  ('admin.distribuidora-norte@inventoryflow.dev', 'Admin Distribuidora Norte', 'demo123'),
  ('admin.clinica-sur@inventoryflow.dev', 'Admin Clinica Sur', 'demo123'),
  ('manager@inventoryflow.dev', 'Manager Demo', 'demo123'),
  ('operator@inventoryflow.dev', 'Operator Demo', 'demo123'),
  ('viewer@inventoryflow.dev', 'Viewer Demo', 'demo123')
ON CONFLICT (email) DO NOTHING;

DELETE FROM public.memberships memberships
USING public.users users
WHERE memberships.user_id = users.id
  AND users.email = 'admin@inventoryflow.dev'
  AND memberships.tenant_id IN ('tenant-norte', 'tenant-sur');

WITH demo_memberships(tenant_id, email, role) AS (
  VALUES
    ('tenant-norte', 'owner@inventoryflow.dev', 'OWNER'),
    ('tenant-norte', 'admin.distribuidora-norte@inventoryflow.dev', 'ADMIN'),
    ('tenant-norte', 'manager@inventoryflow.dev', 'MANAGER'),
    ('tenant-norte', 'operator@inventoryflow.dev', 'OPERATOR'),
    ('tenant-sur', 'owner@inventoryflow.dev', 'OWNER'),
    ('tenant-sur', 'admin.clinica-sur@inventoryflow.dev', 'ADMIN'),
    ('tenant-sur', 'viewer@inventoryflow.dev', 'VIEWER')
)
INSERT INTO public.memberships (tenant_id, user_id, role)
SELECT demo_memberships.tenant_id, users.id, demo_memberships.role
FROM demo_memberships
JOIN public.users users ON users.email = demo_memberships.email
ON CONFLICT (tenant_id, user_id) DO UPDATE SET role = EXCLUDED.role, status = 'active';

WITH product_rows(sku, name, category, unit, reorder_point) AS (
  VALUES
    ('N-CAF-001', 'Cafe premium', 'Alimentos', 'caja', 20),
    ('N-ACE-002', 'Aceite vegetal', 'Alimentos', 'galon', 12),
    ('N-JAB-003', 'Jabon industrial', 'Limpieza', 'pack', 8)
)
INSERT INTO tenant_norte.products (sku, name, category, unit, reorder_point)
SELECT * FROM product_rows
ON CONFLICT (sku) DO NOTHING;

WITH warehouse_rows(name, address) AS (
  VALUES
    ('Bodega Quito', 'Quito'),
    ('Bodega Guayaquil', 'Guayaquil')
)
INSERT INTO tenant_norte.warehouses (name, address)
SELECT * FROM warehouse_rows
ON CONFLICT (name) DO NOTHING;

WITH product_rows(sku, name, category, unit, reorder_point) AS (
  VALUES
    ('S-GUA-001', 'Guantes nitrilo', 'Insumos medicos', 'caja', 30),
    ('S-ALC-002', 'Alcohol antiseptico', 'Insumos medicos', 'litro', 25)
)
INSERT INTO tenant_sur.products (sku, name, category, unit, reorder_point)
SELECT * FROM product_rows
ON CONFLICT (sku) DO NOTHING;

WITH warehouse_rows(name, address) AS (
  VALUES
    ('Farmacia principal', 'Sede principal'),
    ('Laboratorio', 'Laboratorio')
)
INSERT INTO tenant_sur.warehouses (name, address)
SELECT * FROM warehouse_rows
ON CONFLICT (name) DO NOTHING;

INSERT INTO tenant_norte.inventory_items (product_id, warehouse_id, quantity_on_hand, reorder_point)
SELECT products.id, warehouses.id,
  CASE
    WHEN products.sku = 'N-CAF-001' AND warehouses.name = 'Bodega Quito' THEN 46
    WHEN products.sku = 'N-CAF-001' AND warehouses.name = 'Bodega Guayaquil' THEN 15
    WHEN products.sku = 'N-ACE-002' AND warehouses.name = 'Bodega Quito' THEN 9
    WHEN products.sku = 'N-JAB-003' AND warehouses.name = 'Bodega Guayaquil' THEN 31
    ELSE 0
  END,
  products.reorder_point
FROM tenant_norte.products products
CROSS JOIN tenant_norte.warehouses warehouses
WHERE
  (products.sku = 'N-CAF-001' AND warehouses.name IN ('Bodega Quito', 'Bodega Guayaquil'))
  OR (products.sku = 'N-ACE-002' AND warehouses.name = 'Bodega Quito')
  OR (products.sku = 'N-JAB-003' AND warehouses.name = 'Bodega Guayaquil')
ON CONFLICT (product_id, warehouse_id) DO NOTHING;

INSERT INTO tenant_sur.inventory_items (product_id, warehouse_id, quantity_on_hand, reorder_point)
SELECT products.id, warehouses.id,
  CASE
    WHEN products.sku = 'S-GUA-001' AND warehouses.name = 'Farmacia principal' THEN 120
    WHEN products.sku = 'S-ALC-002' AND warehouses.name = 'Farmacia principal' THEN 18
    WHEN products.sku = 'S-ALC-002' AND warehouses.name = 'Laboratorio' THEN 7
    ELSE 0
  END,
  products.reorder_point
FROM tenant_sur.products products
CROSS JOIN tenant_sur.warehouses warehouses
WHERE
  (products.sku = 'S-GUA-001' AND warehouses.name = 'Farmacia principal')
  OR (products.sku = 'S-ALC-002' AND warehouses.name IN ('Farmacia principal', 'Laboratorio'))
ON CONFLICT (product_id, warehouse_id) DO NOTHING;
