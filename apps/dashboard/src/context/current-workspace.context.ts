import { createContext } from 'react';
import type { Workspace } from '@/modules/accounts/types';

export const CurrentWorkspaceContext = createContext<Workspace | null>(null);
