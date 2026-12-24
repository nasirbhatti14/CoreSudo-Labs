import React from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { useAuth } from './contexts/AuthContext';
import { ProtectedRoute } from './components/ProtectedRoute';
import { Layout } from './components/Layout';
import { LoadingState } from './components/States';

import { LoginPage } from './pages/LoginPage';
import { ChangePasswordPage } from './pages/ChangePasswordPage';

import { AdminApplicationsPage } from './pages/admin/AdminApplicationsPage';
import { AdminInternsPage } from './pages/admin/AdminInternsPage';
import { AdminTasksPage } from './pages/admin/AdminTasksPage';
import { AdminSubmissionsPage } from './pages/admin/AdminSubmissionsPage';
import { AdminCertificatesPage } from './pages/admin/AdminCertificatesPage';

import { InternDashboardPage } from './pages/intern/InternDashboardPage';
import { InternTasksPage } from './pages/intern/InternTasksPage';
import { InternTaskDetailPage } from './pages/intern/InternTaskDetailPage';
import { InternCertificatePage } from './pages/intern/InternCertificatePage';

function HomeRedirect() {
  const { user, profile, loading } = useAuth();
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <LoadingState label="Loading CoreSudo Labs LMS..." />
      </div>
    );
  }
  if (!user || !profile) return <Navigate to="/login" replace />;
  if (profile.mustChangePassword === true) return <Navigate to="/change-password" replace />;
  return <Navigate to={profile.role === 'admin' ? '/admin/applications' : '/dashboard'} replace />;
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<HomeRedirect />} />
      <Route path="/login" element={<LoginPage />} />

      <Route
        path="/change-password"
        element={
          <ProtectedRoute allowPasswordChange>
            <ChangePasswordPage />
          </ProtectedRoute>
        }
      />

      {/* Admin Routes */}
      <Route
        path="/admin"
        element={<Navigate to="/admin/applications" replace />}
      />
      <Route
        path="/admin/applications"
        element={
          <ProtectedRoute requiredRole="admin">
            <Layout>
              <AdminApplicationsPage />
            </Layout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/interns"
        element={
          <ProtectedRoute requiredRole="admin">
            <Layout>
              <AdminInternsPage />
            </Layout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/tasks"
        element={
          <ProtectedRoute requiredRole="admin">
            <Layout>
              <AdminTasksPage />
            </Layout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/submissions"
        element={
          <ProtectedRoute requiredRole="admin">
            <Layout>
              <AdminSubmissionsPage />
            </Layout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/certificates"
        element={
          <ProtectedRoute requiredRole="admin">
            <Layout>
              <AdminCertificatesPage />
            </Layout>
          </ProtectedRoute>
        }
      />

      {/* Intern Routes */}
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute requiredRole="intern">
            <Layout>
              <InternDashboardPage />
            </Layout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/tasks"
        element={
          <ProtectedRoute requiredRole="intern">
            <Layout>
              <InternTasksPage />
            </Layout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/tasks/:id"
        element={
          <ProtectedRoute requiredRole="intern">
            <Layout>
              <InternTaskDetailPage />
            </Layout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/certificate"
        element={
          <ProtectedRoute requiredRole="intern">
            <Layout>
              <InternCertificatePage />
            </Layout>
          </ProtectedRoute>
        }
      />

      <Route path="*" element={<HomeRedirect />} />
    </Routes>
  );
}
