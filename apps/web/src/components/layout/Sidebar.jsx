import { can } from "../../domain/permissions.js";

const navItems = [
  { id: "dashboard", label: "Dashboard" },
  { id: "products", label: "Productos", permission: "catalog:write" },
  { id: "movements", label: "Movimientos", permission: "inventory:write" },
  { id: "audit", label: "Auditoria", permission: "audit:read" },
  { id: "admin", label: "Admin", permission: "tenant:admin" },
  { id: "context", label: "Contexto AI" }
];

export function Sidebar({
  tenants,
  activeTenantId,
  activeRole,
  activeView,
  onTenantChange,
  onViewChange,
  onReset,
  session
}) {
  return (
    <aside className="sidebar">
      <div className="brand">
        <span className="brand-mark">IF</span>
        <div>
          <strong>InventoryFlow</strong>
          <small>SaaS multi-tenant</small>
        </div>
      </div>

      <label className="field">
        <span>Tenant activo</span>
        <select value={activeTenantId} disabled={tenants.length === 0} onChange={(event) => onTenantChange(event.target.value)}>
          {tenants.length === 0 ? (
            <option value="">Sin empresas</option>
          ) : tenants.map((tenant) => (
            <option key={tenant.id} value={tenant.id}>
              {tenant.name}
            </option>
          ))}
        </select>
      </label>

      <div className="role-display">
        <span>Rol actual</span>
        <strong>{activeRole}</strong>
      </div>

      {session ? (
        <div className="session-user">
          <span>Usuario</span>
          <strong>{session.user.name}</strong>
          <small>{session.user.email}</small>
        </div>
      ) : null}

      <nav className="nav" aria-label="Secciones">
        {navItems.filter((item) => !item.permission || can(activeRole, item.permission)).map((item) => (
          <button
            key={item.id}
            className={`nav-button ${activeView === item.id ? "active" : ""}`}
            type="button"
            onClick={() => onViewChange(item.id)}
          >
            {item.label}
          </button>
        ))}
      </nav>

      <button className="secondary-button" type="button" onClick={onReset}>
        Reiniciar demo
      </button>
    </aside>
  );
}
