export function ContextView() {
  return (
    <div className="context-grid">
      <article>
        <h2>Que es un tenant</h2>
        <p>Un tenant es una empresa cliente dentro del SaaS. Cada tenant tiene sus propios usuarios, productos, bodegas, inventario y movimientos.</p>
      </article>
      <article>
        <h2>Que hace la aplicacion</h2>
        <p>Gestiona catalogo, bodegas, stock y movimientos de inventario. El objetivo real es que cada empresa controle sus existencias sin ver datos de otras empresas.</p>
      </article>
      <article>
        <h2>Como seguir el desarrollo</h2>
        <p>Cada sesion de Codex debe leer CODEX.md, TAREAS.md y los documentos de decisiones. TAREAS.md se actualiza con lo hecho, riesgos y siguiente paso.</p>
      </article>
    </div>
  );
}
