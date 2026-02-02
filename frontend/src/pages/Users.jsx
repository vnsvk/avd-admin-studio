import { useEffect, useState } from "react";

export default function Users({
  isActive,
  onLoadUsers,
  users,
  status,
  onCreateUser,
  onDeleteUser,
  onResetPassword,
  onUpdateRole
}) {
  const [form, setForm] = useState({ username: "", password: "", role: "user" });

  useEffect(() => {
    if (isActive) {
      onLoadUsers();
    }
  }, [isActive, onLoadUsers]);

  return (
    <section id="users-panel" className={`panel ${isActive ? "active" : ""}`}>
      <div className="card">
        <h2>Users</h2>
        <p>Create users and manage access to this app.</p>
      </div>

      <div className="card">
        <h2>Create User</h2>
        <div className="field-grid">
          <div>
            <label htmlFor="new_username">Username</label>
            <input
              id="new_username"
              type="text"
              value={form.username}
              onChange={(e) => setForm((prev) => ({ ...prev, username: e.target.value }))}
            />
          </div>
          <div>
            <label htmlFor="new_password">Password</label>
            <input
              id="new_password"
              type="password"
              value={form.password}
              onChange={(e) => setForm((prev) => ({ ...prev, password: e.target.value }))}
            />
          </div>
          <div>
            <label htmlFor="new_role">Role</label>
            <select
              id="new_role"
              value={form.role}
              onChange={(e) => setForm((prev) => ({ ...prev, role: e.target.value }))}
            >
              <option value="user">user</option>
              <option value="admin">admin</option>
            </select>
          </div>
        </div>
        <div className="actions" style={{ marginTop: "12px" }}>
          <button
            type="button"
            onClick={() => {
              onCreateUser(form);
              setForm({ username: "", password: "", role: "user" });
            }}
          >
            Create User
          </button>
          <span className="pill" aria-live="polite">{status}</span>
        </div>
      </div>

      <div className="card">
        <h2>Existing Users</h2>
        {users.length === 0 ? (
          <div className="empty-state">No users found.</div>
        ) : (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Username</th>
                  <th>Role</th>
                  <th>Must Change</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map((user) => (
                  <tr key={user.id}>
                    <td>{user.username}</td>
                    <td>
                      <select
                        value={user.role}
                        onChange={(e) => onUpdateRole(user.id, e.target.value)}
                      >
                        <option value="user">user</option>
                        <option value="admin">admin</option>
                      </select>
                    </td>
                    <td>{user.must_change_password ? "yes" : "no"}</td>
                    <td className="actions">
                      <button
                        type="button"
                        className="ghost"
                        onClick={() => onResetPassword(user.id)}
                      >
                        Reset Password
                      </button>
                      <button
                        type="button"
                        className="ghost danger"
                        onClick={() => onDeleteUser(user.id)}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
}
