export const appQueryKeys = {
  session: {
    current: () => ['session', 'current'] as const,
  },
  currentMember: {
    all: () => ['current-member'] as const,
    profile: () => [...appQueryKeys.currentMember.all(), 'profile'] as const,
  },
  indexes: {
    all: (workspaceId: string) => ['indexes', workspaceId] as const,
    list: (workspaceId: string) => [...appQueryKeys.indexes.all(workspaceId), 'list'] as const,
    detail: (workspaceId: string, indexId: string) =>
      [...appQueryKeys.indexes.all(workspaceId), 'detail', indexId] as const,
    records: (workspaceId: string, indexId: string, search: string, after: string | null) =>
      [...appQueryKeys.indexes.detail(workspaceId, indexId), 'records', search, after] as const,
  },
  imports: {
    all: (workspaceId: string) => ['imports', workspaceId] as const,
    latest: (workspaceId: string) => [...appQueryKeys.imports.all(workspaceId), 'latest'] as const,
    list: (workspaceId: string, indexId: string) =>
      [...appQueryKeys.imports.all(workspaceId), 'list', indexId] as const,
    detail: (workspaceId: string, indexId: string, importId: string) =>
      [...appQueryKeys.imports.all(workspaceId), 'detail', indexId, importId] as const,
    rejectedRecords: (workspaceId: string, indexId: string, importId: string, page: number) =>
      [
        ...appQueryKeys.imports.detail(workspaceId, indexId, importId),
        'rejected-records',
        page,
      ] as const,
  },
  emailVerification: {
    byToken: (token: string) => ['email-verification', token] as const,
  },
};
