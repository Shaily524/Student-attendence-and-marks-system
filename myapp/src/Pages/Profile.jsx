import { useAuth } from '../context/Authcontext';

export default function Profile() {
  const { user } = useAuth();

  return (
    <div>
      <div className="page-header">
        <div>
          <h2 className="page-title">My Profile</h2>
          <p className="page-subtitle">Your account information</p>
        </div>
      </div>

      <div className="card" style={{ maxWidth: 500 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 20, marginBottom: 28 }}>
          <div style={{
            width: 70, height: 70,
            background: 'linear-gradient(135deg, #6366f1, #0ea5e9)',
            borderRadius: '50%', display: 'flex', alignItems: 'center',
            justifyContent: 'center', fontSize: 26, fontWeight: 700, color: 'white',
            boxShadow: '0 4px 20px rgba(99,102,241,0.4)',
          }}>
            {user?.name?.charAt(0)?.toUpperCase()}
          </div>
          <div>
            <div style={{ fontSize: 20, fontWeight: 700, color: 'var(--text)' }}>{user?.name}</div>
            <div style={{ fontSize: 13, color: 'var(--primary-light)', textTransform: 'capitalize', marginTop: 2 }}>
              {user?.role}
            </div>
          </div>
        </div>

        {[
          { label: 'Full Name', value: user?.name, icon: '👤' },
          { label: 'Email Address', value: user?.email, icon: '📧' },
          { label: 'Role', value: user?.role, icon: '🔑', capitalize: true },
        ].map(field => (
          <div key={field.label} style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '14px 0', borderBottom: '1px solid var(--border)' }}>
            <span style={{ fontSize: 20 }}>{field.icon}</span>
            <div>
              <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 2 }}>{field.label}</div>
              <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--text)', textTransform: field.capitalize ? 'capitalize' : 'none' }}>
                {field.value}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
