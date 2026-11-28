import type { AuthenticatedMember, WorkspaceContext } from './auth-request.js';

export const ACCESS_TOKEN_VERIFIER = Symbol('ACCESS_TOKEN_VERIFIER');

export interface AccessTokenVerifier {
  verify(accessToken: string): Promise<AuthenticatedMember | undefined>;
}

export const WORKSPACE_ACCESS_RESOLVER = Symbol('WORKSPACE_ACCESS_RESOLVER');

export interface WorkspaceAccessResolver {
  resolve(memberId: string, workspaceId: string): Promise<WorkspaceContext | undefined>;
}
