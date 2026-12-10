import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Layout } from './components/Layout';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import { AbsenPage } from './pages/AbsenPage';
import { LoginPage } from './pages/LoginPage';
import { NotFoundPage } from './pages/NotFoundPage';
import { ProfilPage } from './pages/ProfilPage';
import { RiwayatPage } from './pages/RiwayatPage';
import { AdminAbsensiPage } from './pages/admin/AdminAbsensiPage';
import { AdminDashboard } from './pages/admin/AdminDashboard';
import { AdminKalenderPage } from './pages/admin/AdminKalenderPage';
import { AdminKaryawanPage } from './pages/admin/AdminKaryawanPage';
import { AdminPengaturanPage } from './pages/admin/AdminPengaturanPage';
import { AdminPersetujuanPage } from './pages/admin/AdminPersetujuanPage';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

const ProtectedRoute: React.FC<{
  children: React.ReactNode;
  adminOnly?: boolean;
  employeeOnly?: boolean;
}> = ({ children, adminOnly, employeeOnly }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-[100dvh] flex items-center justify-center bg-background text-sm text-muted">
        Memuat...
      </div>
    );
  }

  if (!user) return <Navigate to="/login" replace />;
  if (adminOnly && user.role !== 'ADMIN_HRD') {
    return <Navigate to="/absen" replace />;
  }
  if (employeeOnly && user.role === 'ADMIN_HRD') {
    return <Navigate to="/admin" replace />;
  }

  return <Layout>{children}</Layout>;
};

const HomeRedirect: React.FC = () => {
  const { user, loading } = useAuth();
  if (loading) return null;
  if (!user) return <Navigate to="/login" replace />;
  return (
    <Navigate to={user.role === 'ADMIN_HRD' ? '/admin' : '/absen'} replace />
  );
};

export const App: React.FC = () => {
  return (
    <ErrorBoundary>
      <QueryClientProvider client={queryClient}>
      <ToastProvider>
        <AuthProvider>
          <BrowserRouter>
            <Routes>
              <Route path="/login" element={<LoginPage />} />
              <Route path="/" element={<HomeRedirect />} />

              <Route
                path="/absen"
                element={
                  <ProtectedRoute employeeOnly>
                    <AbsenPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/riwayat"
                element={
                  <ProtectedRoute employeeOnly>
                    <RiwayatPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/profil"
                element={
                  <ProtectedRoute>
                    <ProfilPage />
                  </ProtectedRoute>
                }
              />

              <Route
                path="/admin"
                element={
                  <ProtectedRoute adminOnly>
                    <AdminDashboard />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/persetujuan"
                element={
                  <ProtectedRoute adminOnly>
                    <AdminPersetujuanPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/karyawan"
                element={
                  <ProtectedRoute adminOnly>
                    <AdminKaryawanPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/absensi"
                element={
                  <ProtectedRoute adminOnly>
                    <AdminAbsensiPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/kalender"
                element={
                  <ProtectedRoute adminOnly>
                    <AdminKalenderPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/pengaturan"
                element={
                  <ProtectedRoute adminOnly>
                    <AdminPengaturanPage />
                  </ProtectedRoute>
                }
              />

              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </BrowserRouter>
        </AuthProvider>
      </ToastProvider>
    </QueryClientProvider>
    </ErrorBoundary>
  );
};

export default App;
