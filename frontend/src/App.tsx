import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { LanguageProvider } from './contexts/LanguageContext';
import { ProtectedRoute } from './components/ProtectedRoute';
import { LoginPage } from './pages/LoginPage';
import { AdminDashboardPage } from './pages/admin/AdminDashboardPage';
import { MarkAttendancePage } from './pages/admin/MarkAttendancePage';
import { AttendanceRecordsPage } from './pages/admin/AttendanceRecordsPage';
import { TeamsDepartmentsPage } from './pages/admin/TeamsDepartmentsPage';
import { TeamHeadsPage } from './pages/admin/TeamHeadsPage';
import { ReportsPage } from './pages/admin/ReportsPage';
import { SettingsPage } from './pages/admin/SettingsPage';
import { HeadDashboardPage } from './pages/head/HeadDashboardPage';
import { HeadPortalEntryPage } from './pages/head/HeadPortalEntryPage';

export function App() {
  return (
    <LanguageProvider>
      <AuthProvider>
        <BrowserRouter>
        <Routes>
          {/* Portal Switcher (local passwordless) / Common Login (when deployed with AUTH_REQUIRED=true) */}
          <Route path="/login" element={<LoginPage />} />
          <Route path="/switch" element={<LoginPage forceSwitch />} />

          {/* Protected Admin Portal */}
          <Route
            path="/admin/dashboard"
            element={
              <ProtectedRoute allowedRole="admin">
                <AdminDashboardPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/mark-attendance"
            element={
              <ProtectedRoute allowedRole="admin">
                <MarkAttendancePage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/records"
            element={
              <ProtectedRoute allowedRole="admin">
                <AttendanceRecordsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/teams"
            element={
              <ProtectedRoute allowedRole="admin">
                <TeamsDepartmentsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/heads"
            element={
              <ProtectedRoute allowedRole="admin">
                <TeamHeadsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/reports"
            element={
              <ProtectedRoute allowedRole="admin">
                <ReportsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/settings"
            element={
              <ProtectedRoute allowedRole="admin">
                <SettingsPage />
              </ProtectedRoute>
            }
          />
          <Route path="/admin" element={<Navigate to="/admin/dashboard" replace />} />

          {/* Direct Personal Team Head Link (1-click open for Vadivelu, Painter Mani, etc.) */}
          <Route path="/head/portal/:headId" element={<HeadPortalEntryPage />} />

          {/* Protected Team Head Portal */}
          <Route
            path="/head/dashboard"
            element={
              <ProtectedRoute allowedRole="team_head">
                <HeadDashboardPage />
              </ProtectedRoute>
            }
          />
          <Route path="/head" element={<Navigate to="/head/dashboard" replace />} />
          <Route path="/leader/*" element={<Navigate to="/head/dashboard" replace />} />

          {/* Default Fallback — straight to Dashboard (auto-enters Admin when passwordless) */}
          <Route path="/" element={<Navigate to="/admin/dashboard" replace />} />
          <Route path="*" element={<Navigate to="/admin/dashboard" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
    </LanguageProvider>
  );
}

export default App;
