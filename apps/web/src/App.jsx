import { Sidebar } from "./components/layout/Sidebar.jsx";
import { Topbar } from "./components/layout/Topbar.jsx";
import { AdminView } from "./components/views/AdminView.jsx";
import { AuditView } from "./components/views/AuditView.jsx";
import { ContextView } from "./components/views/ContextView.jsx";
import { DashboardView } from "./components/views/DashboardView.jsx";
import { MovementsView } from "./components/views/MovementsView.jsx";
import { ProductsView } from "./components/views/ProductsView.jsx";
import { LoginView } from "./components/views/LoginView.jsx";
import { useInventoryApp } from "./hooks/useInventoryApp.js";

const viewTitles = {
  dashboard: "Dashboard",
  products: "Productos",
  movements: "Movimientos",
  audit: "Auditoria",
  admin: "Admin",
  context: "Contexto AI"
};

const explanations = {
  dashboard: "Este dashboard muestra datos solo del tenant activo. Cambia de tenant en la barra lateral y veras otro conjunto de productos, bodegas y movimientos.",
  products: "El catalogo pertenece al tenant seleccionado. Un SKU puede repetirse en otra empresa, pero debe ser unico dentro del mismo tenant.",
  movements: "El stock no se edita directamente: se modifica registrando movimientos. Esta es una regla central para mantener trazabilidad.",
  audit: "La auditoria registra cambios sensibles por tenant. En una version real, estos eventos serian inmutables y consultables solo por roles autorizados.",
  admin: "Panel administrativo para crear usuarios y asignar roles dentro del tenant activo.",
  context: "Estos son los terminos y reglas de continuidad para explicar la prueba y para que otros developers sigan el trabajo con Codex."
};

export function App() {
  const app = useInventoryApp();
  const tenantName = app.activeTenant?.name || "Sin tenant";
  const visibleTenants = app.session
    ? app.tenants.filter((tenant) => app.session.memberships.some((membership) => membership.tenantId === tenant.id))
    : app.tenants;

  if (!app.session) {
    return <LoginView onLogin={app.login} error={app.error} />;
  }

  return (
    <div className="app-shell">
      <Sidebar
        tenants={visibleTenants}
        activeTenantId={app.activeTenantId}
        activeRole={app.activeRole}
        activeView={app.activeView}
        onTenantChange={app.setActiveTenantId}
        onViewChange={app.setActiveView}
        onReset={app.resetDemo}
        session={app.session}
      />

      <main className="main">
        <Topbar
          title={viewTitles[app.activeView]}
          tenantName={tenantName}
          role={app.activeRole}
          session={app.session}
          onCreateTenant={app.createTenant}
          onDeleteTenant={app.deleteTenant}
          onLogout={app.logout}
        />
        <section className="info-band">
          <strong>Concepto:</strong> {explanations[app.activeView]}
        </section>
        {app.error ? <section className="danger-text">{app.error}</section> : null}
        {app.loading ? <section>Cargando datos desde la API...</section> : null}
        {visibleTenants.length === 0 && app.activeRole === "OWNER" ? <EmptyTenantView /> : renderView(app)}
      </main>
    </div>
  );
}

function EmptyTenantView() {
  return (
    <section className="empty-state">
      <p className="eyebrow">Primer paso</p>
      <h2>No hay empresas creadas</h2>
      <p>
        Usa el boton `Nueva empresa` en la parte superior derecha. Al crearla, el sistema generara una cuenta ADMIN propia para esa empresa y mostrara sus credenciales en una ventana.
      </p>
    </section>
  );
}

function renderView(app) {
  if (!app.activeTenant) return null;
  if (app.activeView === "dashboard") return <DashboardView products={app.products} inventory={app.inventory} movements={app.movements} />;
  if (app.activeView === "products") return <ProductsView products={app.products} inventory={app.inventory} role={app.activeRole} onCreateProduct={app.createProduct} onDeleteProduct={app.deleteProduct} />;
  if (app.activeView === "movements") return <MovementsView products={app.products} warehouses={app.warehouses} inventory={app.inventory} movements={app.movements} role={app.activeRole} onCreateMovement={app.createMovement} />;
  if (app.activeView === "audit") return <AuditView audit={app.audit} role={app.activeRole} />;
  if (app.activeView === "admin") return <AdminView users={app.users} role={app.activeRole} currentUserId={app.session.user.id} onCreateUser={app.createUser} onDeleteUser={app.deleteUser} />;
  return <ContextView />;
}
