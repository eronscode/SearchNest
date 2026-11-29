import { Navigate } from 'react-router';
import { AuthLayout } from '@/components/Layouts/AuthLayout';
import { Routes } from '@/config/routes';
import { useAuth } from '@/hooks/useAuth';
import { NavigateToLogIn } from '../redirects';

export const OnboardingRoute = () => {
  const { status } = useAuth();

  if (status === 'signed-out') return <NavigateToLogIn />;
  if (status === 'signed-in') return <Navigate to={Routes.home} replace />;
  return <AuthLayout />;
};
