import { useMutation, useQueryClient } from '@tanstack/react-query';
import { ApiRoutes } from '@/api';
import { api } from '@/lib/axios';
import { clearSession } from '../utils';

const logOut = async (): Promise<void> => {
  await api.post(ApiRoutes.auth.logOut);
};

export const useLogOut = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: logOut,
    onSettled: () => clearSession(queryClient),
  });
};
