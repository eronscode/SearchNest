import { Navigate, useLocation } from 'react-router';
import { Routes } from '@/config/routes';

export const NavigateToLogIn = () => {
  const { pathname, search } = useLocation();
  const redirect = `${pathname}${search}`;
  const query = redirect === Routes.home ? '' : `?redirect=${encodeURIComponent(redirect)}`;
  return <Navigate to={`${Routes.logIn}${query}`} replace />;
};
