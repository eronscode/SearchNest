import { Navigate, useSearchParams } from 'react-router';
import { AuthLayout } from '@/components/Layouts/AuthLayout';
import { Routes } from '@/config/routes';
import { useAuth } from '@/hooks/useAuth';
import { getSafeRedirect } from '@/modules/accounts/utils';

export const GuestRoute = () => {
  const { status } = useAuth();
  const [searchParams] = useSearchParams();

  if (status === 'signed-out') return <AuthLayout />;
  return <Navigate to={getSafeRedirect(searchParams.get('redirect')) ?? Routes.home} replace />;
};
