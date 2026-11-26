import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/Authcontext';
import { ToastProvider } from './components/Toast';
import ProtectedRoute from './components/ProtectedRoute';
import AppLayout from './components/AppLayout';
import Login from './Pages/Login';

// Admin Pages
import AdminDashboard from './Pages/Admin/AdminDashboard';
import ManageStudents from './Pages/Admin/ManageStudents';
import ManageTeachers from './Pages/Admin/ManageTeachers';
import ManageClasses from './Pages/Admin/ManageClasses';
import ManageExams from './Pages/Admin/ManageExams';
import AdminReports from './Pages/Admin/AdminReports';

// Teacher Pages
import TeacherDashboard from './Pages/Teacher/TeacherDashboard';
import MarkAttendance from './Pages/Teacher/MarkAttendance';
import AttendanceHistory from './Pages/Teacher/AttendanceHistory';
import EnterMarks from './Pages/Teacher/EnterMarks';
import TeacherReports from './Pages/Teacher/TeacherReports';

// Student Pages
import StudentDashboard from './Pages/Student/StudentDashboard';
import MyAttendance from './Pages/Student/MyAttendance';
import MyMarks from './Pages/Student/MyMarks';
import ReportCard from './Pages/Student/ReportCard';

// Shared Pages
import Profile from './Pages/Profile';
import ChangePassword from './Pages/ChangePassword';

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <ToastProvider>
          <Routes>
            {/* Public */}
            <Route path="/login" element={<Login />} />
            <Route path="/" element={<Navigate to="/login" replace />} />
            <Route path="/unauthorized" element={
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh', flexDirection: 'column', gap: 16 }}>
                <div style={{ fontSize: 48 }}>🚫</div>
                <h2 style={{ color: '#ef4444' }}>Unauthorized Access</h2>
                <p style={{ color: '#94a3b8' }}>You don't have permission to view this page.</p>
              </div>
            } />

            {/* Admin Routes */}
            <Route element={
              <ProtectedRoute roles={['admin']}>
                <AppLayout />
              </ProtectedRoute>
            }>
              <Route path="/admin/dashboard" element={<AdminDashboard />} />
              <Route path="/admin/students" element={<ManageStudents />} />
              <Route path="/admin/teachers" element={<ManageTeachers />} />
              <Route path="/admin/classes" element={<ManageClasses />} />
              <Route path="/admin/exams" element={<ManageExams />} />
              <Route path="/admin/reports" element={<AdminReports />} />
              <Route path="/admin/profile" element={<Profile />} />
              <Route path="/admin/change-password" element={<ChangePassword />} />
            </Route>

            {/* Teacher Routes */}
            <Route element={
              <ProtectedRoute roles={['teacher']}>
                <AppLayout />
              </ProtectedRoute>
            }>
              <Route path="/teacher/dashboard" element={<TeacherDashboard />} />
              <Route path="/teacher/attendance" element={<MarkAttendance />} />
              <Route path="/teacher/attendance-history" element={<AttendanceHistory />} />
              <Route path="/teacher/marks" element={<EnterMarks />} />
              <Route path="/teacher/reports" element={<TeacherReports />} />
              <Route path="/teacher/profile" element={<Profile />} />
              <Route path="/teacher/change-password" element={<ChangePassword />} />
            </Route>

            {/* Student Routes */}
            <Route element={<ProtectedRoute roles={['student']}><AppLayout /></ProtectedRoute>}>
              <Route path="/student/dashboard" element={<StudentDashboard />} />
              <Route path="/student/attendance" element={<MyAttendance />} />
              <Route path="/student/marks" element={<MyMarks />} />
              <Route path="/student/report-card" element={<ReportCard />} />
              <Route path="/student/profile" element={<Profile />} />
              <Route path="/student/change-password" element={<ChangePassword />} />
            </Route>

            {/* 404 */}
            <Route path="*" element={
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh', flexDirection: 'column', gap: 16 }}>
                <div style={{ fontSize: 64 }}>🔍</div>
                <h2 style={{ color: '#94a3b8' }}>Page Not Found</h2>
              </div>
            } />
          </Routes>
        </ToastProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
