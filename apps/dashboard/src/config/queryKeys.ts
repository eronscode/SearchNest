export const appQueryKeys = {
  session: {
    current: () => ['session', 'current'] as const,
  },
  currentMember: {
    all: () => ['current-member'] as const,
    profile: () => [...appQueryKeys.currentMember.all(), 'profile'] as const,
  },
  emailVerification: {
    byToken: (token: string) => ['email-verification', token] as const,
  },
};
