import { useState } from 'react';
import { useAuth } from '../context/Authcontext';
import { useToast } from '../components/Toast';

export default function ChangePassword() {
  const { changePassword } = useAuth();
  const toast = useToast();
  const [form, setForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (form.newPassword.length < 6) { setError('New password must be at least 6 characters.'); return; }
    if (form.newPassword !== form.confirmPassword) { setError('New passwords do not match.'); return; }
    setLoading(true);
    try {
      await changePassword(form.currentPassword, form.newPassword);
      toast('Password changed successfully! 🔐', 'success');
      setForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to change password.');
    } finally { setLoading(false); }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h2 className="page-title">Change Password</h2>
          <p className="page-subtitle">Update your account password</p>
        </div>
      </div>

      <div className="card" style={{ maxWidth: 480 }}>
        {error && (
          <div className="alert alert-danger" style={{ marginBottom: 20 }}>
            <span>⚠️</span><span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Current Password *</label>
            <input
              type="password"
              className="form-input"
              required
              value={form.currentPassword}
              onChange={e => setForm({ ...form, currentPassword: e.target.value })}
              placeholder="Enter current password"
              id="current-password"
            />
          </div>
          <div className="form-group">
            <label className="form-label">New Password *</label>
            <input
              type="password"
              className="form-input"
              required
              value={form.newPassword}
              onChange={e => setForm({ ...form, newPassword: e.target.value })}
              placeholder="Min 6 characters"
              id="new-password"
            />
          </div>
          <div className="form-group">
            <label className="form-label">Confirm New Password *</label>
            <input
              type="password"
              className="form-input"
              required
              value={form.confirmPassword}
              onChange={e => setForm({ ...form, confirmPassword: e.target.value })}
              placeholder="Re-enter new password"
              id="confirm-password"
            />
          </div>

          {form.newPassword && form.confirmPassword && form.newPassword !== form.confirmPassword && (
            <p className="form-error">Passwords do not match</p>
          )}

          <div style={{ marginTop: 8 }}>
            <button type="submit" className="btn btn-primary" disabled={loading} id="change-password-btn">
              {loading ? 'Changing...' : '🔐 Change Password'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
