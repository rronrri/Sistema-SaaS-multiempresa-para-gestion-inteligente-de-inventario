export function LoginView({ onLogin, error }) {
  async function handleSubmit(event) {
    event.preventDefault();
    const result = await onLogin(Object.fromEntries(new FormData(event.currentTarget)));
    if (!result.ok) alert(result.message);
  }

  return (
    <main className="login-screen">
      <section className="login-panel">
        <p className="eyebrow">InventoryFlow</p>
        <h1>Iniciar sesion</h1>
        <form className="form-grid" onSubmit={handleSubmit}>
          <label>Email<input name="email" type="email" required defaultValue="owner@inventoryflow.dev" /></label>
          <label>Password<input name="password" type="password" required defaultValue="demo123" /></label>
          <button className="primary-button" type="submit">Entrar</button>
        </form>
        {error ? <p className="danger-text">{error}</p> : null}
        <div className="login-examples">
          <strong>Acceso inicial</strong>
          <span>owner@inventoryflow.dev / demo123</span>
        </div>
      </section>
    </main>
  );
}
