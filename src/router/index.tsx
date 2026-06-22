import { createBrowserRouter, Navigate, useLocation, useNavigate, Outlet } from 'react-router-dom';
import { useEffect } from 'react';
import { useAuthStore } from '@/store/useAuthStore';
import Login from '@/pages/Login';
import Dashboard from '@/pages/Dashboard';
import DashboardLayout from '@/components/Layout/DashboardLayout';
import MainLayout from '@/components/Layout/MainLayout';
import Tickets from '@/pages/Tickets';
import Booking from '@/pages/Tickets/Booking';
import Refund from '@/pages/Tickets/Refund';
import Dispatch from '@/pages/Dispatch';
import Emergency from '@/pages/Dispatch/Emergency';
import Gate from '@/pages/Gate';
import Service from '@/pages/Service';
import PriorityPassenger from '@/pages/Service/PriorityPassenger';
import Catering from '@/pages/Service/Catering';
import Analytics from '@/pages/Analytics';
import Report from '@/pages/Analytics/Report';
import Credit from '@/pages/Credit';
import System from '@/pages/System';
import type { UserRole } from '@/components/Layout/Sidebar';

function RequireAuth({ children }: { children: React.ReactNode }) {
  const { isAuthenticated } = useAuthStore();
  const location = useLocation();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  return <>{children}</>;
}

function MainAuthLayout() {
  const { isAuthenticated, user, logout } = useAuthStore();
  const navigate = useNavigate();

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login', { replace: true });
    }
  }, [isAuthenticated, navigate]);

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  if (!isAuthenticated) {
    return null;
  }

  const role = (user?.role === 'admin' ? 'admin' : user?.role === 'operator' ? 'dispatcher' : 'passenger') as UserRole;

  return (
    <MainLayout
      role={role}
      userName={user?.realName || '用户'}
      onLogout={handleLogout}
    />
  );
}

function DashboardAuthLayout() {
  const { isAuthenticated } = useAuthStore();
  const navigate = useNavigate();

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login', { replace: true });
    }
  }, [isAuthenticated, navigate]);

  if (!isAuthenticated) {
    return null;
  }

  return <DashboardLayout />;
}

export const router = createBrowserRouter([
  {
    path: '/login',
    element: <Login />,
  },
  {
    path: '/',
    element: <Navigate to="/dashboard" replace />,
  },
  {
    path: '/dashboard',
    element: (
      <RequireAuth>
        <DashboardAuthLayout />
      </RequireAuth>
    ),
    children: [
      { index: true, element: <Dashboard /> },
    ],
  },
  {
    path: '/',
    element: (
      <RequireAuth>
        <MainAuthLayout />
      </RequireAuth>
    ),
    children: [
      { path: 'tickets', element: <Tickets /> },
      { path: 'tickets/booking', element: <Booking /> },
      { path: 'tickets/refund', element: <Refund /> },
      { path: 'dispatch', element: <Dispatch /> },
      { path: 'dispatch/emergency', element: <Emergency /> },
      { path: 'gate', element: <Gate /> },
      { path: 'service', element: <Service /> },
      { path: 'service/priority', element: <PriorityPassenger /> },
      { path: 'service/catering', element: <Catering /> },
      { path: 'analytics', element: <Analytics /> },
      { path: 'analytics/report', element: <Report /> },
      { path: 'credit', element: <Credit /> },
      { path: 'system', element: <System /> },
    ],
  },
]);

export default router;
