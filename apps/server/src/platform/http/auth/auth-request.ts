import type { Permission } from '@searchnest/authorization';
import type { Request } from 'express';

export type AuthenticatedMember = { memberId: string; sessionId: string };

export type WorkspaceContext = {
  workspaceId: string;
  workspaceName: string;
  joinedAt: Date;
  role: string;
  permissions: Permission[];
};

export type AuthRequest = Request & { member?: AuthenticatedMember; workspace?: WorkspaceContext };
