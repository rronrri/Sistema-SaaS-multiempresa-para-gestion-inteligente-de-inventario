const API_URL = import.meta.env.VITE_API_URL || "http://localhost:4000";

export async function fetchTenants() {
  return request("/api/tenants");
}

export async function createTenantApi(context, payload) {
  return request("/api/tenants", {
    method: "POST",
    context,
    body: payload
  });
}

export async function deleteTenantApi(context, tenantId) {
  return request(`/api/tenants/${encodeURIComponent(tenantId)}`, {
    method: "DELETE",
    context
  });
}

export async function loginApi(payload) {
  return request("/api/auth/login", {
    method: "POST",
    body: payload
  });
}

export async function resetDemoApi() {
  return request("/api/demo/reset", { method: "POST" });
}

export async function fetchProducts(context) {
  return request("/api/products", { context });
}

export async function createProductApi(context, payload) {
  return request("/api/products", {
    method: "POST",
    context,
    body: payload
  });
}

export async function deleteProductApi(context, productId) {
  return request(`/api/products/${encodeURIComponent(productId)}`, {
    method: "DELETE",
    context
  });
}

export async function fetchInventory(context) {
  return request("/api/inventory", { context });
}

export async function fetchWarehouses(context) {
  return request("/api/warehouses", { context });
}

export async function fetchMovements(context) {
  return request("/api/stock-movements", { context });
}

export async function createMovementApi(context, payload) {
  return request("/api/stock-movements", {
    method: "POST",
    context,
    body: payload
  });
}

export async function fetchAuditEvents(context) {
  return request("/api/audit-events", { context });
}

export async function fetchUsers(context) {
  return request("/api/users", { context });
}

export async function createUserApi(context, payload) {
  return request("/api/users", {
    method: "POST",
    context,
    body: payload
  });
}

export async function deleteUserApi(context, userId) {
  return request(`/api/users/${encodeURIComponent(userId)}`, {
    method: "DELETE",
    context
  });
}

async function request(path, options = {}) {
  const headers = {
    "Content-Type": "application/json"
  };

  if (options.context?.tenantId) headers["X-Tenant-Id"] = options.context.tenantId;
  if (options.context?.role) headers["X-Role"] = options.context.role;
  if (options.context?.userId) headers["X-User-Id"] = options.context.userId;

  const response = await fetch(`${API_URL}${path}`, {
    method: options.method || "GET",
    headers,
    body: options.body ? JSON.stringify(options.body) : undefined
  });

  const payload = await response.json();
  if (!response.ok) {
    return { ok: false, status: response.status, message: payload.message || "Error de API", payload };
  }

  return { ok: true, status: response.status, payload };
}
