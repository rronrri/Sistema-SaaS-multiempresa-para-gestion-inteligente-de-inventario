import { useEffect, useMemo, useState } from "react";
import {
  createMovementApi,
  createProductApi,
  createTenantApi,
  createUserApi,
  deleteProductApi,
  deleteTenantApi,
  deleteUserApi,
  fetchAuditEvents,
  fetchInventory,
  fetchMovements,
  fetchProducts,
  fetchUsers,
  fetchWarehouses,
  fetchTenants,
  loginApi,
  resetDemoApi
} from "../services/apiClient.js";

export function useInventoryApp() {
  const [tenants, setTenants] = useState([]);
  const [products, setProducts] = useState([]);
  const [inventory, setInventory] = useState([]);
  const [warehouses, setWarehouses] = useState([]);
  const [movements, setMovements] = useState([]);
  const [audit, setAudit] = useState([]);
  const [users, setUsers] = useState([]);
  const [session, setSession] = useState(null);
  const [activeTenantId, setActiveTenantId] = useState("");
  const [activeRole, setActiveRole] = useState("VIEWER");
  const [activeView, setActiveView] = useState("dashboard");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const activeTenant = useMemo(
    () => tenants.find((tenant) => tenant.id === activeTenantId),
    [activeTenantId, tenants]
  );

  const allowedViews = useMemo(() => viewsForRole(activeRole), [activeRole]);

  useEffect(() => {
    loadTenants();
  }, []);

  useEffect(() => {
    if (activeTenantId && session) loadTenantData();
  }, [activeTenantId, activeRole]);

  useEffect(() => {
    if (!allowedViews.includes(activeView)) {
      setActiveView(defaultViewForRole(activeRole));
    }
  }, [activeRole, activeView, allowedViews]);

  async function loadTenants() {
    setLoading(true);
    const result = await fetchTenants();
    if (!result.ok) {
      setError(result.message);
      setLoading(false);
      return;
    }
    setTenants(result.payload.tenants);
    setActiveTenantId(result.payload.tenants[0]?.id || "");
    setLoading(false);
  }

  async function loadTenantData() {
    setLoading(true);
    setError("");
    const context = { tenantId: activeTenantId, role: activeRole };
    const [productsResult, warehousesResult, inventoryResult, movementsResult, auditResult, usersResult] = await Promise.all([
      fetchProducts(context),
      fetchWarehouses(context),
      fetchInventory(context),
      fetchMovements(context),
      fetchAuditEvents(context),
      fetchUsers(context)
    ]);

    if (!productsResult.ok || !warehousesResult.ok || !inventoryResult.ok || !movementsResult.ok) {
      setError(productsResult.message || warehousesResult.message || inventoryResult.message || movementsResult.message);
      setLoading(false);
      return;
    }

    setProducts(productsResult.payload.products);
    setWarehouses(warehousesResult.payload.warehouses);
    setInventory(inventoryResult.payload.inventory);
    setMovements(movementsResult.payload.movements);
    setAudit(auditResult.ok ? auditResult.payload.audit : []);
    setUsers(usersResult.ok ? usersResult.payload.users : []);
    setLoading(false);
  }

  async function login(payload) {
    const result = await loginApi(payload);
    if (!result.ok) return result;
    const membership = result.payload.memberships[0];
    if (!membership && result.payload.user.email !== "owner@inventoryflow.dev") {
      return { ok: false, message: "Este usuario no tiene empresas asignadas." };
    }
    setSession(result.payload);
    setActiveTenantId(membership?.tenantId || "");
    setActiveRole(membership?.role || "OWNER");
    setActiveView(defaultViewForRole(membership?.role || "OWNER"));
    return { ok: true };
  }

  function logout() {
    setSession(null);
    setProducts([]);
    setInventory([]);
    setWarehouses([]);
    setMovements([]);
    setAudit([]);
    setUsers([]);
    setActiveRole("VIEWER");
    setActiveView("dashboard");
  }

  async function createProduct(payload) {
    const result = await createProductApi({ tenantId: activeTenantId, role: activeRole }, payload);
    if (!result.ok) return result;
    await loadTenantData();
    return { ok: true };
  }

  async function deleteProduct(productId) {
    const result = await deleteProductApi({ tenantId: activeTenantId, role: activeRole }, productId);
    if (!result.ok) return result;
    await loadTenantData();
    return { ok: true };
  }

  async function createTenant(payload) {
    const result = await createTenantApi({ role: activeRole }, payload);
    if (!result.ok) return result;
    const tenantsResult = await fetchTenants();
    if (tenantsResult.ok) {
      const newMembership = { tenantId: result.payload.tenant.id, role: "OWNER" };
      setTenants(tenantsResult.payload.tenants);
      setSession((current) => current
        ? { ...current, memberships: [...current.memberships, newMembership] }
        : current);
      setActiveTenantId(result.payload.tenant.id);
      setActiveRole("OWNER");
      setActiveView(defaultViewForRole("OWNER"));
    }
    return { ok: true, admin: result.payload.admin };
  }

  async function deleteTenant() {
    const result = await deleteTenantApi({ tenantId: activeTenantId, role: activeRole }, activeTenantId);
    if (!result.ok) return result;

    const nextMemberships = session.memberships.filter((membership) => membership.tenantId !== activeTenantId);
    setSession((current) => current ? { ...current, memberships: nextMemberships } : current);
    setTenants((current) => current.filter((tenant) => tenant.id !== activeTenantId));

    const nextMembership = nextMemberships[0];
    if (!nextMembership) {
      setProducts([]);
      setInventory([]);
      setWarehouses([]);
      setMovements([]);
      setAudit([]);
      setUsers([]);
      setActiveTenantId("");
      setActiveRole("OWNER");
      setActiveView("dashboard");
      return { ok: true };
    }

    setActiveTenantId(nextMembership.tenantId);
    setActiveRole(nextMembership.role);
    setActiveView(defaultViewForRole(nextMembership.role));
    return { ok: true };
  }

  function changeTenant(tenantId) {
    const membership = session?.memberships.find((item) => item.tenantId === tenantId);
    if (!membership) {
      setError("Este usuario no tiene una membresia asignada para esa empresa.");
      return;
    }
    setError("");
    setActiveTenantId(tenantId);
    setActiveRole(membership.role);
    setActiveView(defaultViewForRole(membership.role));
  }

  async function createUser(payload) {
    const result = await createUserApi({ tenantId: activeTenantId, role: activeRole, userId: session?.user.id }, payload);
    if (!result.ok) return result;
    await loadTenantData();
    return { ok: true };
  }

  async function deleteUser(userId) {
    const result = await deleteUserApi({ tenantId: activeTenantId, role: activeRole, userId: session?.user.id }, userId);
    if (!result.ok) return result;
    setUsers((current) => current.filter((user) => user.id !== userId));
    return { ok: true };
  }

  async function createMovement(payload) {
    const result = await createMovementApi({ tenantId: activeTenantId, role: activeRole }, payload);
    if (!result.ok) return result;
    await loadTenantData();
    return { ok: true };
  }

  async function resetDemo() {
    const result = await resetDemoApi();
    if (result.ok) setTenants(result.payload.tenants);
    const membership = session?.memberships[0];
    if (membership) {
      setActiveTenantId(membership.tenantId);
      setActiveRole(membership.role);
      setActiveView(defaultViewForRole(membership.role));
    }
  }

  return {
    tenants,
    activeTenant,
    activeTenantId,
    activeRole,
    activeView,
    session,
    products,
    inventory,
    warehouses,
    movements,
    audit,
    users,
    loading,
    error,
    setActiveTenantId: changeTenant,
    setActiveView,
    login,
    logout,
    createTenant,
    deleteTenant,
    createUser,
    deleteUser,
    createProduct,
    deleteProduct,
    createMovement,
    resetDemo
  };
}

function defaultViewForRole(role) {
  if (role === "ADMIN") return "admin";
  if (role === "OPERATOR") return "movements";
  return "dashboard";
}

function viewsForRole(role) {
  const views = ["dashboard", "context"];
  if (["OWNER", "ADMIN", "MANAGER"].includes(role)) views.push("products");
  if (["OWNER", "ADMIN", "MANAGER", "OPERATOR"].includes(role)) views.push("movements");
  if (["OWNER", "ADMIN"].includes(role)) views.push("audit");
  if (role === "ADMIN") views.push("admin");
  return views;
}
