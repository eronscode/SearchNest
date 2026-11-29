export const Routes = {
  home: '/',
  signUp: '/sign-up',
  logIn: '/log-in',
  verifyEmail: '/verify-email',
  forgotPassword: '/forgot-password',
  resetPassword: '/reset-password',
  onboarding: '/onboarding',
  workspace: {
    root: '/workspaces/:workspaceId',
    indexes: '/workspaces/:workspaceId/indexes',
    settings: '/workspaces/:workspaceId/settings',
    account: '/workspaces/:workspaceId/account',
  },
} as const;
