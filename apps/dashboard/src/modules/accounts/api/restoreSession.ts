import { useQuery } from '@tanstack/react-query';
import { appQueryKeys } from '@/config/queryKeys';
import { refreshSession } from '@/lib/axios/refresh';

export const useRestoreSession = () =>
  useQuery({
    queryKey: appQueryKeys.session.current(),
    queryFn: refreshSession,
    staleTime: Infinity,
  });
