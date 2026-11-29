import { Navigate, type RouteObject } from 'react-router';
import { AuthLayout } from '@/components/Layouts/AuthLayout';
import { Routes } from '@/config/routes';
import {
  accountsGuestRoutes,
  accountsOnboardingRoutes,
  accountsPublicRoutes,
  accountsWorkspaceRoutes,
} from '@/modules/accounts/routes';
import { indexesRoutes } from '@/modules/indexes/routes';
import { GuestRoute, OnboardingRoute, SignedInRoute, WorkspaceRoute } from './guards';
import { HomeRedirect, WorkspaceIndexRedirect } from './redirects';

export const appRoutes: RouteObject[] = [
  { element: <GuestRoute />, children: accountsGuestRoutes },
  { element: <AuthLayout />, children: accountsPublicRoutes },
  { element: <OnboardingRoute />, children: accountsOnboardingRoutes },
  {
    element: <SignedInRoute />,
    children: [
      { path: Routes.home, element: <HomeRedirect /> },
      {
        path: Routes.workspace.root,
        element: <WorkspaceRoute />,
        children: [
          { index: true, element: <WorkspaceIndexRedirect /> },
          ...indexesRoutes,
          ...accountsWorkspaceRoutes,
        ],
      },
    ],
  },
  { path: '*', element: <Navigate to={Routes.home} replace /> },
];
