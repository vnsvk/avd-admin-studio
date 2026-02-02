export default function ChangePassword({ onChangePassword, status }) {
  return (
    <div className="app-shell" style={{ gridTemplateColumns: "1fr" }}>
      <section className="app-main" style={{ alignItems: "center", justifyContent: "center" }}>
        <div className="card" style={{ maxWidth: "420px", width: "100%", marginTop: "80px" }}>
          <h2>Change Password</h2>
          <p>Update your password before continuing.</p>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const form = e.currentTarget;
              const currentPassword = form.current_password.value;
              const newPassword = form.new_password.value;
              onChangePassword(currentPassword, newPassword);
            }}
          >
            <div className="field-grid" style={{ gridTemplateColumns: "1fr" }}>
              <div>
                <label htmlFor="current_password">Current Password</label>
                <input id="current_password" name="current_password" type="password" required />
              </div>
              <div>
                <label htmlFor="new_password">New Password</label>
                <input id="new_password" name="new_password" type="password" required />
              </div>
            </div>
            <div className="actions" style={{ marginTop: "12px" }}>
              <button type="submit">Update Password</button>
              <span className="pill" aria-live="polite">{status}</span>
            </div>
          </form>
        </div>
      </section>
    </div>
  );
}
