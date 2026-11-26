import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/Authcontext';

const adminLinks = [
  { to: '/admin/dashboard', icon: '📊', label: 'Dashboard' },
  { to: '/admin/students', icon: '🎓', label: 'Students' },
  { to: '/admin/teachers', icon: '👨‍🏫', label: 'Teachers' },
  { to: '/admin/classes', icon: '🏫', label: 'Classes & Subjects' },
  { to: '/admin/exams', icon: '📝', label: 'Exams' },
  { to: '/admin/reports', icon: '📈', label: 'Reports' },
];

const teacherLinks = [
  { to: '/teacher/dashboard', icon: '📊', label: 'Dashboard' },
  { to: '/teacher/attendance', icon: '✅', label: 'Mark Attendance' },
  { to: '/teacher/attendance-history', icon: '📋', label: 'Attendance History' },
  { to: '/teacher/marks', icon: '🏆', label: 'Enter Marks' },
  { to: '/teacher/reports', icon: '📈', label: 'Class Reports' },
];

const studentLinks = [
  { to: '/student/dashboard', icon: '📊', label: 'Dashboard' },
  { to: '/student/attendance', icon: '📅', label: 'My Attendance' },
  { to: '/student/marks', icon: '🏆', label: 'My Marks' },
  { to: '/student/report-card', icon: '📄', label: 'Report Card' },
];

const linksByRole = { admin: adminLinks, teacher: teacherLinks, student: studentLinks };

export default function Sidebar({ open, onClose }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const links = linksByRole[user?.role] || [];

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className={`sidebar ${open ? 'open' : ''}`}>
      <div className="sidebar-logo">
        <div className="sidebar-logo-inner">
          <div className="sidebar-logo-icon">🎓</div>
          <div>
            <div className="sidebar-logo-text">EduTrack</div>
            <div className="sidebar-logo-sub">Attendance & Marks</div>
          </div>
        </div>
      </div>

      <div className="sidebar-nav">
        <div className="sidebar-section-label">Navigation</div>
        {links.map(link => (
          <NavLink
            key={link.to}
            to={link.to}
            className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
            onClick={onClose}
          >
            <span className="sidebar-link-icon">{link.icon}</span>
            {link.label}
          </NavLink>
        ))}

        <div className="sidebar-section-label" style={{ marginTop: 12 }}>Account</div>
        <NavLink
          to={`/${user?.role}/profile`}
          className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
          onClick={onClose}
        >
          <span className="sidebar-link-icon">👤</span>
          Profile
        </NavLink>
        <NavLink
          to={`/${user?.role}/change-password`}
          className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
          onClick={onClose}
        >
          <span className="sidebar-link-icon">🔐</span>
          Change Password
        </NavLink>
      </div>

      <div className="sidebar-footer">
        <button className="sidebar-link" style={{ color: '#f87171' }} onClick={handleLogout}>
          <span className="sidebar-link-icon">🚪</span>
          Logout
        </button>
      </div>
    </nav>
  );
}
