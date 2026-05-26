import { can } from "../../domain/permissions.js";
import { productName, warehouseName } from "../../domain/inventory.js";
import { formatDate } from "../../utils/formatters.js";

export function MovementsView({ products, warehouses, inventory, movements, role, onCreateMovement }) {
  const allowed = can(role, "inventory:write");
  const sortedMovements = movements.slice().sort((a, b) => new Date(b.at) - new Date(a.at));

  async function handleSubmit(event) {
    event.preventDefault();
    const payload = Object.fromEntries(new FormData(event.currentTarget));
    const result = await onCreateMovement(payload);
    if (!result.ok) {
      alert(result.message);
      return;
    }
    event.currentTarget.reset();
  }

  return (
    <div className="workspace-grid">
      <section>
        <div className="section-heading">
          <h2>Historial de movimientos</h2>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Fecha</th>
                <th>Tipo</th>
                <th>Producto</th>
                <th>Bodega</th>
                <th>Cantidad</th>
                <th>Motivo</th>
              </tr>
            </thead>
            <tbody>
              {sortedMovements.map((movement) => (
                <tr key={movement.id}>
                  <td>{formatDate(movement.at)}</td>
                  <td><span className="pill">{movement.type}</span></td>
                  <td>{productName(products, movement.productId)}</td>
                  <td>{warehouseName(inventory, movement.warehouseId)}</td>
                  <td>{movement.quantity}</td>
                  <td>{movement.reason}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <aside className="panel">
        <h2>Registrar movimiento</h2>
        <form className="form-grid" onSubmit={handleSubmit}>
          <label>
            Producto
            <select name="productId" required disabled={!allowed}>
              {products.map((product) => (
                <option key={product.id} value={product.id}>{product.sku} - {product.name}</option>
              ))}
            </select>
          </label>
          <label>
            Bodega
            <select name="warehouseId" required disabled={!allowed}>
              {warehouses.map((warehouse) => (
                <option key={warehouse.id} value={warehouse.id}>{warehouse.name}</option>
              ))}
            </select>
          </label>
          <label>
            Tipo
            <select name="type" required disabled={!allowed}>
              <option value="RECEIPT">Entrada</option>
              <option value="SALE">Salida</option>
              <option value="ADJUSTMENT_IN">Ajuste positivo</option>
              <option value="ADJUSTMENT_OUT">Ajuste negativo</option>
            </select>
          </label>
          <label>Cantidad<input name="quantity" type="number" min="1" required defaultValue="1" disabled={!allowed} /></label>
          <label>Motivo<input name="reason" required defaultValue="Demo" maxLength="80" disabled={!allowed} /></label>
          <button className="primary-button" type="submit" disabled={!allowed}>Guardar movimiento</button>
        </form>
        <p className="hint">
          {allowed ? "Este rol puede registrar movimientos. El stock se actualizara por transaccion simulada." : "Este rol no puede registrar movimientos. VIEWER solo consulta informacion."}
        </p>
      </aside>
    </div>
  );
}
