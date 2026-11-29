import { queryOptions, useQuery } from '@tanstack/react-query';
import { ApiRoutes } from '@/api';
import { appQueryKeys } from '@/config/queryKeys';
import { api } from '@/lib/axios';
import type { Member } from '../types';

const getCurrentMember = async (signal?: AbortSignal): Promise<Member> => {
  const response = await api.get<Member>(ApiRoutes.me.base, { signal });
  return response.data;
};

export const getCurrentMemberQueryOptions = () =>
  queryOptions({
    queryKey: appQueryKeys.currentMember.profile(),
    queryFn: ({ signal }) => getCurrentMember(signal),
  });

export const useGetCurrentMember = ({ isEnabled }: { isEnabled: boolean }) =>
  useQuery({ ...getCurrentMemberQueryOptions(), enabled: isEnabled });
