import { useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Sidebar from './Sidebar';
import Navbar from './Navbar';

const pageTitles = {
  '/admin/dashboard': ['Dashboard', 'Overview of your institution'],
  '/admin/students': ['Students', 'Manage student records'],
  '/admin/teachers': ['Teachers', 'Manage teacher accounts'],
  '/admin/classes': ['Classes & Subjects', 'Manage classes and subjects'],
  '/admin/exams': ['Exams', 'Manage exam schedules'],
  '/admin/reports': ['Reports', 'View attendance and result reports'],
  '/admin/profile': ['My Profile', 'Your account details'],
  '/admin/change-password': ['Change Password', 'Update your password'],
  '/teacher/dashboard': ['Dashboard', 'Your teaching overview'],
  '/teacher/attendance': ['Mark Attendance', 'Record daily attendance'],
  '/teacher/attendance-history': ['Attendance History', 'View past attendance records'],
  '/teacher/marks': ['Enter Marks', 'Record student marks'],
  '/teacher/reports': ['Class Reports', 'View class performance'],
  '/teacher/profile': ['My Profile', 'Your account details'],
  '/teacher/change-password': ['Change Password', 'Update your password'],
  '/student/dashboard': ['Dashboard', 'Your academic overview'],
  '/student/attendance': ['My Attendance', 'View your attendance record'],
  '/student/marks': ['My Marks', 'View your exam marks'],
  '/student/report-card': ['Report Card', 'Download your report card'],
  '/student/profile': ['My Profile', 'Your account details'],
  '/student/change-password': ['Change Password', 'Update your password'],
};

export default function AppLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();
  const [title, subtitle] = pageTitles[location.pathname] || ['EduTrack', ''];

  return (
    <div className="app-layout">
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="main-content">
        <Navbar
          onMenuClick={() => setSidebarOpen(o => !o)}
          pageTitle={title}
          pageSubtitle={subtitle}
        />
        <div className="page-container">
          <Outlet />
        </div>
      </div>
      {sidebarOpen && (
        <div
          style={{ position: 'fixed', inset: 0, zIndex: 99, background: 'rgba(0,0,0,0.5)' }}
          onClick={() => setSidebarOpen(false)}
        />
      )}
    </div>
  );
}
