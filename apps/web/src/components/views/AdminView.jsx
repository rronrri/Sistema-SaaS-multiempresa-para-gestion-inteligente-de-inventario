import { assignableRoles } from "../../domain/permissions.js";

export function AdminView({ users, role, currentUserId, onCreateUser, onDeleteUser }) {
  const allowed = role === "ADMIN";

  async function handleSubmit(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const result = await onCreateUser(Object.fromEntries(new FormData(form)));
    if (!result.ok) {
      alert(result.message);
      return;
    }
    form.reset();
  }

  async function handleDelete(user) {
    const confirmed = window.confirm(`Quitar a ${user.email} de esta empresa?`);
    if (!confirmed) return;
    const result = await onDeleteUser(user.id);
    if (!result.ok) alert(result.message);
  }

  return (
    <div className="workspace-grid">
      <section>
        <div className="section-heading">
          <div>
            <p className="eyebrow">Administracion</p>
            <h2>Usuarios de la empresa activa</h2>
          </div>
          <span className="count-badge">{users.length} usuarios</span>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Nombre</th>
                <th>Email</th>
                <th>Rol</th>
                <th>Estado</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {users.map((user) => {
                const isCurrentUser = user.id === currentUserId;
                return (
                  <tr key={user.id}>
                    <td>{user.name}</td>
                    <td>{user.email}</td>
                    <td><span className="pill">{user.role}</span></td>
                    <td>{user.status}</td>
                    <td>
                      <button
                        className="danger-button"
                        type="button"
                        disabled={!allowed || user.role === "OWNER" || isCurrentUser}
                        onClick={() => handleDelete(user)}
                      >
                        {isCurrentUser ? "Tu cuenta" : "Quitar"}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      <aside className="panel">
        <h2>Crear usuario</h2>
        <form className="form-grid" onSubmit={handleSubmit}>
          <label>Nombre<input name="name" required disabled={!allowed} /></label>
          <label>Email<input name="email" type="email" required disabled={!allowed} /></label>
          <label>Password<input name="password" required defaultValue="demo123" disabled={!allowed} /></label>
          <label>
            Rol
            <select name="role" required disabled={!allowed}>
              {assignableRoles.map((item) => <option key={item} value={item}>{item}</option>)}
            </select>
          </label>
          <button className="primary-button" type="submit" disabled={!allowed}>Crear usuario</button>
        </form>
        <p className="hint">{allowed ? "ADMIN puede crear usuarios y asignar roles." : "Solo ADMIN puede administrar usuarios."}</p>
      </aside>
    </div>
  );
}
