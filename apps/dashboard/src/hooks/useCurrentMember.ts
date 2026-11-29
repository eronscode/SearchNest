import { useAuth } from './useAuth';

export const useCurrentMember = () => {
  const auth = useAuth();
  if (auth.status !== 'signed-in') throw new Error('useCurrentMember needs a signed-in Member');
  return auth.member;
};
