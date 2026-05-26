import { can } from "../../domain/permissions.js";
import { totalStock } from "../../domain/inventory.js";

export function ProductsView({ products, inventory, role, onCreateProduct, onDeleteProduct }) {
  const allowed = can(role, "catalog:write");

  async function handleSubmit(event) {
    event.preventDefault();
    const payload = Object.fromEntries(new FormData(event.currentTarget));
    const result = await onCreateProduct(payload);
    if (!result.ok) {
      alert(result.message);
      return;
    }
    event.currentTarget.reset();
  }

  async function handleDeleteProduct(product) {
    const stock = totalStock(inventory, product.id);
    const confirmed = window.confirm(`Eliminar "${product.name}" del catalogo? Stock actual: ${stock}.`);
    if (!confirmed) return;
    const result = await onDeleteProduct(product.id);
    if (!result.ok) alert(result.message);
  }

  return (
    <div className="workspace-grid">
      <section>
        <div className="section-heading">
          <h2>Catalogo</h2>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>SKU</th>
                <th>Producto</th>
                <th>Categoria</th>
                <th>Stock</th>
                <th>Reorden</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {products.map((product) => {
                const stock = totalStock(inventory, product.id);
                return (
                  <tr key={product.id}>
                    <td><strong>{product.sku}</strong></td>
                    <td>{product.name}<br /><small>{product.unit}</small></td>
                    <td>{product.category}</td>
                    <td>{stock}</td>
                    <td>{product.reorderPoint}</td>
                    <td>
                      <button
                        className="danger-button"
                        type="button"
                        disabled={!allowed || stock > 0}
                        onClick={() => handleDeleteProduct(product)}
                      >
                        Eliminar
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
        <h2>Nuevo producto</h2>
        <form className="form-grid" onSubmit={handleSubmit}>
          <label>SKU<input name="sku" required maxLength="16" disabled={!allowed} /></label>
          <label>Nombre<input name="name" required maxLength="60" disabled={!allowed} /></label>
          <label>Categoria<input name="category" required maxLength="32" disabled={!allowed} /></label>
          <label>Unidad<input name="unit" required defaultValue="unidad" maxLength="20" disabled={!allowed} /></label>
          <label>Punto de reorden<input name="reorderPoint" type="number" min="0" required defaultValue="10" disabled={!allowed} /></label>
          <button className="primary-button" type="submit" disabled={!allowed}>Crear producto</button>
        </form>
        <p className="hint">
          {allowed ? "Este rol puede crear productos dentro del tenant activo." : "Este rol no puede crear productos. Inicia sesion con OWNER, ADMIN o MANAGER."}
        </p>
      </aside>
    </div>
  );
}
