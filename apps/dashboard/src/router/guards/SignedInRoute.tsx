import { Navigate, Outlet } from 'react-router';
import { Routes } from '@/config/routes';
import { useAuth } from '@/hooks/useAuth';
import { NavigateToLogIn } from '../redirects';

export const SignedInRoute = () => {
  const { status } = useAuth();

  if (status === 'signed-out') return <NavigateToLogIn />;
  if (status === 'onboarding') return <Navigate to={Routes.onboarding} replace />;
  return <Outlet />;
};
