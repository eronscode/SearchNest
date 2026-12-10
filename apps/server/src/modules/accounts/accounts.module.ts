import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { AuthenticationGuard } from '@/platform/http/auth/guards/authentication.guard.js';
import { WorkspaceAccessGuard } from '@/platform/http/auth/guards/workspace-access.guard.js';
import { ACCESS_TOKEN_VERIFIER, WORKSPACE_ACCESS_RESOLVER } from '@/platform/http/auth/ports.js';
import { AccountsAccessTokenVerifier } from './api/auth/access-token.verifier.js';
import { AccountsWorkspaceAccessResolver } from './api/auth/workspace-access.resolver.js';
import { AuthController } from './api/http/controller/auth.controller.js';
import { MeController } from './api/http/controller/me.controller.js';
import { WorkspacesController } from './api/http/controller/workspaces.controller.js';
import { CreateWorkspaceHandler } from './application/command/create-workspace/create-workspace.handler.js';
import { LogInHandler } from './application/command/log-in/log-in.handler.js';
import { LogOutHandler } from './application/command/log-out/log-out.handler.js';
import { RequestPasswordResetHandler } from './application/command/request-password-reset/request-password-reset.handler.js';
import { ResetPasswordHandler } from './application/command/reset-password/reset-password.handler.js';
import { RefreshSessionHandler } from './application/command/refresh-session/refresh-session.handler.js';
import { SendVerificationEmailHandler } from './application/command/send-verification-email/send-verification-email.handler.js';
import { SignUpHandler } from './application/command/sign-up/sign-up.handler.js';
import { UpdateMeHandler } from './application/command/update-me/update-me.handler.js';
import { UpdateWorkspaceHandler } from './application/command/update-workspace/update-workspace.handler.js';
import { VerifyEmailHandler } from './application/command/verify-email/verify-email.handler.js';
import { GetMeHandler } from './application/query/get-me/get-me.handler.js';
import { GetMemberNamesHandler } from './application/query/get-member-names/get-member-names.handler.js';
import { GetWorkspaceAccessHandler } from './application/query/get-workspace-access/get-workspace-access.handler.js';
import { MemberTokenRepositoryImpl } from './infrastructure/database/repository/member-token.repository.js';
import { MemberRepositoryImpl } from './infrastructure/database/repository/member.repository.js';
import { RoleRepositoryImpl } from './infrastructure/database/repository/role.repository.js';
import { SessionRepositoryImpl } from './infrastructure/database/repository/session.repository.js';
import { WorkspaceRepositoryImpl } from './infrastructure/database/repository/workspace.repository.js';
import { AccountEmails } from './infrastructure/email/account-emails.js';
import { AccessTokens } from './infrastructure/security/access-tokens.js';
import { PasswordHasher } from './infrastructure/security/password-hasher.js';
import { SessionTokenIssuer } from './infrastructure/security/session-token-issuer.js';
import { TokenSecrets } from './infrastructure/security/token-secrets.js';
import { MemberTokenIssuer } from './infrastructure/security/member-token-issuer.js';
import {
  MEMBER_REPOSITORY,
  MEMBER_TOKEN_REPOSITORY,
  ROLE_REPOSITORY,
  SESSION_REPOSITORY,
  WORKSPACE_REPOSITORY,
} from './accounts.tokens.js';

const commandHandlers = [
  SignUpHandler,
  VerifyEmailHandler,
  SendVerificationEmailHandler,
  LogInHandler,
  RefreshSessionHandler,
  LogOutHandler,
  RequestPasswordResetHandler,
  ResetPasswordHandler,
  UpdateMeHandler,
  CreateWorkspaceHandler,
  UpdateWorkspaceHandler,
];

const queryHandlers = [GetMeHandler, GetMemberNamesHandler, GetWorkspaceAccessHandler];

const repositories = [
  { provide: MEMBER_REPOSITORY, useClass: MemberRepositoryImpl },
  { provide: SESSION_REPOSITORY, useClass: SessionRepositoryImpl },
  { provide: MEMBER_TOKEN_REPOSITORY, useClass: MemberTokenRepositoryImpl },
  { provide: WORKSPACE_REPOSITORY, useClass: WorkspaceRepositoryImpl },
  { provide: ROLE_REPOSITORY, useClass: RoleRepositoryImpl },
];

@Module({
  controllers: [AuthController, MeController, WorkspacesController],
  providers: [
    ...commandHandlers,
    ...queryHandlers,
    ...repositories,
    AccessTokens,
    PasswordHasher,
    TokenSecrets,
    SessionTokenIssuer,
    MemberTokenIssuer,
    AccountEmails,
    { provide: ACCESS_TOKEN_VERIFIER, useClass: AccountsAccessTokenVerifier },
    { provide: WORKSPACE_ACCESS_RESOLVER, useClass: AccountsWorkspaceAccessResolver },
    { provide: APP_GUARD, useClass: AuthenticationGuard },
    { provide: APP_GUARD, useClass: WorkspaceAccessGuard },
  ],
})
export class AccountsModule {}
