import { can } from "../../domain/permissions.js";
import { formatDate } from "../../utils/formatters.js";

export function AuditView({ audit, role }) {
  if (!can(role, "audit:read")) {
    return (
      <section>
        <div className="section-heading">
          <h2>Auditoria del tenant</h2>
        </div>
        <p className="danger-text">Este rol no puede ver auditoria. Inicia sesion con OWNER o ADMIN para probar permisos.</p>
      </section>
    );
  }

  return (
    <section>
      <div className="section-heading">
        <h2>Auditoria del tenant</h2>
      </div>
      {audit.length === 0 ? (
        <p>No hay eventos de auditoria generados en esta sesion.</p>
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Fecha</th>
                <th>Accion</th>
                <th>Detalle</th>
                <th>Rol</th>
              </tr>
            </thead>
            <tbody>
              {audit.map((event) => (
                <tr key={event.id}>
                  <td>{formatDate(event.at)}</td>
                  <td>{event.action}</td>
                  <td>{event.detail}</td>
                  <td>{event.role}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
