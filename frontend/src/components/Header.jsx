export default function Header({ title, globalStatus, user, onLogout }) {
  return (
    <header className="app-header">
      <h1>{title}</h1>
      <div className="header-right">
        <span className="pill"><span className="dot"></span> Service: Online</span>
        <span className="pill">Azure | Prod</span>
        {user ? <span className="pill">{user.username}</span> : null}
        {user && onLogout ? (
          <button type="button" className="ghost" onClick={onLogout}>Logout</button>
        ) : null}
        <span className="pill" aria-live="polite">{globalStatus}</span>
      </div>
    </header>
  );
}
