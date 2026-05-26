import { productName, totalStock, warehouseName } from "../../domain/inventory.js";

export function DashboardView({ products, inventory, movements }) {
  const stock = inventory.reduce((sum, item) => sum + item.quantity, 0);
  const lowStock = products.filter((product) => totalStock(inventory, product.id) < product.reorderPoint).length;
  const recentMovements = movements.slice().sort((a, b) => new Date(b.at) - new Date(a.at)).slice(0, 5);

  return (
    <>
      <div className="metrics-grid">
        <Metric label="Productos activos" value={products.length} />
        <Metric label="Stock total" value={stock} />
        <Metric label="Bajo punto de reorden" value={lowStock} warning />
        <Metric label="Movimientos" value={movements.length} />
      </div>

      <div className="split-layout">
        <section>
          <div className="section-heading">
            <h2>Stock por producto</h2>
          </div>
          <div className="list">
            {products.map((product) => {
              const quantity = totalStock(inventory, product.id);
              const isLow = quantity < product.reorderPoint;
              return (
                <div className={`list-item ${isLow ? "danger" : ""}`} key={product.id}>
                  <div>
                    <strong>{product.name}</strong>
                    <br />
                    <small>{product.sku} - reorden {product.reorderPoint}</small>
                  </div>
                  <span className="pill">{quantity} {product.unit}</span>
                </div>
              );
            })}
          </div>
        </section>

        <section>
          <div className="section-heading">
            <h2>Actividad reciente</h2>
          </div>
          <div className="list">
            {recentMovements.map((movement) => (
              <div className="list-item" key={movement.id}>
                <div>
                  <strong>{movement.type}</strong>
                  <br />
                  <small>{productName(products, movement.productId)} - {warehouseName(inventory, movement.warehouseId)}</small>
                </div>
                <span>{movement.quantity}</span>
              </div>
            ))}
          </div>
        </section>
      </div>
    </>
  );
}

function Metric({ label, value, warning = false }) {
  return (
    <article className={`metric ${warning ? "warning" : ""}`}>
      <span>{label}</span>
      <strong>{value}</strong>
    </article>
  );
}
