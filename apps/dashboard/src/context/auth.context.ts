import { createContext } from 'react';
import type { Member, Workspace } from '@/modules/accounts/types';

export type AuthState =
  | { status: 'signed-out' }
  | { status: 'onboarding'; member: Member }
  | { status: 'signed-in'; member: Member; workspace: Workspace };

export const AuthContext = createContext<AuthState | null>(null);
