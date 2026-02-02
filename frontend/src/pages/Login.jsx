export default function Login({ onLogin, status }) {
  return (
    <div className="app-shell" style={{ gridTemplateColumns: "1fr" }}>
      <section className="app-main" style={{ alignItems: "center", justifyContent: "center" }}>
        <div className="card" style={{ maxWidth: "420px", width: "100%", marginTop: "80px" }}>
          <h2>Sign in</h2>
          <p>Use your account to access AVD Admin Studio.</p>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const form = e.currentTarget;
              const username = form.username.value.trim();
              const password = form.password.value;
              onLogin(username, password);
            }}
          >
            <div className="field-grid" style={{ gridTemplateColumns: "1fr" }}>
              <div>
                <label htmlFor="login_username">Username</label>
                <input id="login_username" name="username" type="text" required />
              </div>
              <div>
                <label htmlFor="login_password">Password</label>
                <input id="login_password" name="password" type="password" required />
              </div>
            </div>
            <div className="actions" style={{ marginTop: "12px" }}>
              <button type="submit">Login</button>
              <span className="pill" aria-live="polite">{status}</span>
            </div>
          </form>
          <div className="hint-row" style={{ marginTop: "12px" }}>
            <span className="hint">Default: admin / admin</span>
          </div>
        </div>
      </section>
    </div>
  );
}
