import type { RouteObject } from 'react-router';
import { Routes } from '@/config/routes';
import { lazyImport } from '@/utils/lazyImport';

const { SignUp } = lazyImport(() => import('./pages/SignUp'), 'SignUp');
const { LogIn } = lazyImport(() => import('./pages/LogIn'), 'LogIn');
const { VerifyEmail } = lazyImport(() => import('./pages/VerifyEmail'), 'VerifyEmail');
const { ForgotPassword } = lazyImport(() => import('./pages/ForgotPassword'), 'ForgotPassword');
const { ResetPassword } = lazyImport(() => import('./pages/ResetPassword'), 'ResetPassword');
const { Onboarding } = lazyImport(() => import('./pages/Onboarding'), 'Onboarding');
const { Account } = lazyImport(() => import('./pages/Account'), 'Account');
const { WorkspaceSettings } = lazyImport(
  () => import('./pages/WorkspaceSettings'),
  'WorkspaceSettings',
);

export const accountsGuestRoutes: RouteObject[] = [
  { path: Routes.signUp, element: <SignUp /> },
  { path: Routes.logIn, element: <LogIn /> },
  { path: Routes.forgotPassword, element: <ForgotPassword /> },
];

export const accountsPublicRoutes: RouteObject[] = [
  { path: Routes.verifyEmail, element: <VerifyEmail /> },
  { path: Routes.resetPassword, element: <ResetPassword /> },
];

export const accountsOnboardingRoutes: RouteObject[] = [
  { path: Routes.onboarding, element: <Onboarding /> },
];

export const accountsWorkspaceRoutes: RouteObject[] = [
  { path: Routes.workspace.settings, element: <WorkspaceSettings /> },
  { path: Routes.workspace.account, element: <Account /> },
];
