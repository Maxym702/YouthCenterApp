import { Navigate, Route, Routes } from 'react-router-dom';
import { AppLayout } from './components/layout/AppLayout';
import { ProtectedRoute } from './components/layout/ProtectedRoute';
import { LoginPage } from './pages/LoginPage';
import { LandingPage } from './pages/LandingPage';
import { DashboardPage } from './pages/DashboardPage';
import { MembersListPage } from './pages/MembersListPage';
import { MemberFormPage } from './pages/MemberFormPage';
import { MemberDetailPage } from './pages/MemberDetailPage';
import { EventsListPage } from './pages/EventsListPage';
import { EventFormPage } from './pages/EventFormPage';
import { EventDetailPage } from './pages/EventDetailPage';
import { NotificationsPage } from './pages/NotificationsPage';
import { ReportsPage } from './pages/ReportsPage';
import { SettingsPage } from './pages/SettingsPage';

function App() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/login" element={<LoginPage />} />

      <Route
        element={
          <ProtectedRoute>
            <AppLayout />
          </ProtectedRoute>
        }
      >
        <Route path="/dashboard" element={<DashboardPage />} />

        <Route
          path="/members"
          element={
            <ProtectedRoute roles={['admin', 'coordinator']}>
              <MembersListPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/members/new"
          element={
            <ProtectedRoute roles={['admin']}>
              <MemberFormPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/members/:id"
          element={
            <ProtectedRoute roles={['admin', 'coordinator']}>
              <MemberDetailPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/members/:id/edit"
          element={
            <ProtectedRoute roles={['admin']}>
              <MemberFormPage />
            </ProtectedRoute>
          }
        />

        <Route path="/events" element={<EventsListPage />} />
        <Route
          path="/events/new"
          element={
            <ProtectedRoute roles={['admin', 'coordinator']}>
              <EventFormPage />
            </ProtectedRoute>
          }
        />
        <Route path="/events/:id" element={<EventDetailPage />} />
        <Route
          path="/events/:id/edit"
          element={
            <ProtectedRoute roles={['admin', 'coordinator']}>
              <EventFormPage />
            </ProtectedRoute>
          }
        />

        <Route path="/notifications" element={<NotificationsPage />} />

        <Route
          path="/reports"
          element={
            <ProtectedRoute roles={['admin']}>
              <ReportsPage />
            </ProtectedRoute>
          }
        />

        <Route path="/settings" element={<SettingsPage />} />

        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Route>
    </Routes>
  );
}

export default App;
