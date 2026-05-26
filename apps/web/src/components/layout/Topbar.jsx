import { useState } from "react";

export function Topbar({ title, tenantName, role, session, onCreateTenant, onDeleteTenant, onLogout }) {
  const [creatingTenant, setCreatingTenant] = useState(false);
  const [createdAdmin, setCreatedAdmin] = useState(null);
  const [actionsOpen, setActionsOpen] = useState(false);
  const canManageTenants = role === "OWNER";
  const hasTenant = tenantName !== "Sin tenant";

  async function handleCreateTenant(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const result = await onCreateTenant(Object.fromEntries(new FormData(form)));
    if (!result.ok) {
      alert(result.message);
      return;
    }
    form.reset();
    setCreatingTenant(false);
    setCreatedAdmin(result.admin);
  }

  async function handleDeleteTenant() {
    if (!hasTenant) return;
    const confirmed = window.confirm(`Eliminar definitivamente la empresa "${tenantName}"?`);
    if (!confirmed) return;
    const result = await onDeleteTenant();
    if (!result.ok) alert(result.message);
  }

  return (
    <header className="topbar">
      <div>
        <p className="eyebrow">Prueba tecnica Advancedflow</p>
        <h1>{title}</h1>
      </div>
      <div className="topbar-session">
        {canManageTenants ? (
          <div className="action-menu" aria-label="Acciones de cuenta">
            <button className="outline-button" type="button" onClick={() => setActionsOpen((open) => !open)}>
              Acciones
            </button>
            {actionsOpen ? (
              <div className="action-menu-list">
                <button
                  type="button"
                  onClick={() => {
                    setActionsOpen(false);
                    setCreatingTenant(true);
                  }}
                >
                  Nueva empresa
                </button>
                <button
                  className="danger-menu-item"
                  type="button"
                  disabled={!hasTenant}
                  onClick={() => {
                    setActionsOpen(false);
                    handleDeleteTenant();
                  }}
                >
                  Eliminar empresa
                </button>
                <button type="button" onClick={onLogout}>
                  Cerrar sesion
                </button>
              </div>
            ) : null}
          </div>
        ) : null}
        <div className="session-card">
          <span>{tenantName}</span>
          <strong>Rol: {role}</strong>
          {session ? <small>{session.user.email}</small> : null}
        </div>
        {!canManageTenants ? (
          <button className="logout-button" type="button" onClick={onLogout}>
            Cerrar sesion
          </button>
        ) : null}
      </div>

      {creatingTenant ? (
        <div className="modal-backdrop" role="presentation">
          <section className="modal-panel" aria-label="Crear empresa">
            <div className="section-heading">
              <div>
                <p className="eyebrow">Nueva empresa</p>
                <h2>Crear tenant</h2>
              </div>
              <button className="ghost-button" type="button" onClick={() => setCreatingTenant(false)}>
                Cerrar
              </button>
            </div>
            <form className="form-grid" onSubmit={handleCreateTenant}>
              <label>
                Nombre de empresa
                <input name="name" required maxLength="60" placeholder="Ej. Tienda Quito" autoFocus />
              </label>
              <button className="primary-button" type="submit">Crear empresa</button>
            </form>
          </section>
        </div>
      ) : null}

      {createdAdmin ? (
        <div className="modal-backdrop" role="presentation">
          <section className="modal-panel" aria-label="Credenciales admin">
            <div className="section-heading">
              <div>
                <p className="eyebrow">Empresa creada</p>
                <h2>Cuenta admin asignada</h2>
              </div>
              <button className="ghost-button" type="button" onClick={() => setCreatedAdmin(null)}>
                Cerrar
              </button>
            </div>
            <div className="credential-box">
              <span>Email</span>
              <strong>{createdAdmin.email}</strong>
              <span>Password</span>
              <strong>{createdAdmin.password}</strong>
            </div>
          </section>
        </div>
      ) : null}
    </header>
  );
}
