import { listAuditEvents } from "./modules/audit/auditController.js";
import { login } from "./modules/auth/authController.js";
import { createMovement, getInventory, listMovements } from "./modules/inventory/inventoryController.js";
import { createProduct, deleteProduct, listProducts } from "./modules/products/productsController.js";
import { getRedisStatus } from "./modules/redis/redisController.js";
import { createTenant, deleteTenant, listTenants, resetDemo } from "./modules/tenants/tenantsController.js";
import { createUser, deleteUser, listUsers } from "./modules/users/usersController.js";
import { listWarehouses } from "./modules/warehouses/warehousesController.js";
import { notFound, sendJson, sendNoContent } from "./http/response.js";

export async function router(req, res) {
  const url = new URL(req.url, `http://${req.headers.host}`);
  const path = url.pathname;

  if (req.method === "OPTIONS") return sendNoContent(res);
  if (req.method === "GET" && path === "/health") return sendJson(res, 200, { ok: true, service: "inventoryflow-api" });
  if (req.method === "POST" && path === "/api/auth/login") return login(req, res);
  if (req.method === "GET" && path === "/api/redis/status") return getRedisStatus(req, res);
  if (req.method === "GET" && path === "/api/tenants") return listTenants(req, res);
  if (req.method === "POST" && path === "/api/tenants") return createTenant(req, res);
  if (req.method === "DELETE" && path.startsWith("/api/tenants/")) {
    return deleteTenant(req, res, decodeURIComponent(path.replace("/api/tenants/", "")));
  }
  if (req.method === "POST" && path === "/api/demo/reset") return resetDemo(req, res);
  if (req.method === "GET" && path === "/api/products") return listProducts(req, res);
  if (req.method === "POST" && path === "/api/products") return createProduct(req, res);
  if (req.method === "DELETE" && path.startsWith("/api/products/")) {
    return deleteProduct(req, res, decodeURIComponent(path.replace("/api/products/", "")));
  }
  if (req.method === "GET" && path === "/api/warehouses") return listWarehouses(req, res);
  if (req.method === "GET" && path === "/api/inventory") return getInventory(req, res);
  if (req.method === "GET" && path === "/api/stock-movements") return listMovements(req, res);
  if (req.method === "POST" && path === "/api/stock-movements") return createMovement(req, res);
  if (req.method === "GET" && path === "/api/audit-events") return listAuditEvents(req, res);
  if (req.method === "GET" && path === "/api/users") return listUsers(req, res);
  if (req.method === "POST" && path === "/api/users") return createUser(req, res);
  if (req.method === "DELETE" && path.startsWith("/api/users/")) {
    return deleteUser(req, res, decodeURIComponent(path.replace("/api/users/", "")));
  }

  return notFound(res);
}
