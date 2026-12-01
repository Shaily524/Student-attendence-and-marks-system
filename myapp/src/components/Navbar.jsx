import { useAuth } from '../context/Authcontext';

export default function Navbar({ onMenuClick, pageTitle, pageSubtitle }) {
  const { user } = useAuth();

  const initials = user?.name
    ? user.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)
    : '?';

  return (
    <header className="navbar">
      <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
        <button
          onClick={onMenuClick}
          style={{
            background: 'none', border: '1px solid var(--border)', borderRadius: 8,
            color: 'var(--text-muted)', cursor: 'pointer', padding: '6px 10px',
            fontSize: 16, display: 'none'
          }}
          className="menu-btn"
          aria-label="Open menu"
        >
          ☰
        </button>
        <div className="navbar-left">
          <h1>{pageTitle || 'EduTrack'}</h1>
          {pageSubtitle && <p>{pageSubtitle}</p>}
        </div>
      </div>

      <div className="navbar-right">
        <div className="navbar-user">
          <div className="navbar-user-info">
            <div className="navbar-user-name">{user?.name}</div>
            <div className="navbar-user-role">{user?.role}</div>
          </div>
          <div className="navbar-avatar">{initials}</div>
        </div>
      </div>
    </header>
  );
}
