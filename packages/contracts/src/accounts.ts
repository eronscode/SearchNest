import type { Permission } from '@searchnest/authorization';
import { z } from 'zod';

export const PASSWORD_MIN_LENGTH = 10;
export const PASSWORD_MAX_LENGTH = 128;

const email = z.email().max(320);
const password = z.string().min(PASSWORD_MIN_LENGTH).max(PASSWORD_MAX_LENGTH);

export const SignUpRequest = z.object({ email, password });
export type SignUpRequest = z.infer<typeof SignUpRequest>;

export const LogInRequest = z.object({
  email,
  password: z.string().min(1).max(PASSWORD_MAX_LENGTH),
});
export type LogInRequest = z.infer<typeof LogInRequest>;

export const VerifyEmailRequest = z.object({ token: z.string().min(1).max(200) });
export type VerifyEmailRequest = z.infer<typeof VerifyEmailRequest>;

export const VerificationEmailRequest = z.object({ email });
export type VerificationEmailRequest = z.infer<typeof VerificationEmailRequest>;

const personName = z.string().trim().min(1).max(100);

export const UpdateMeRequest = z.object({ firstName: personName, lastName: personName });
export type UpdateMeRequest = z.infer<typeof UpdateMeRequest>;

export const CreateWorkspaceRequest = z.object({ name: z.string().trim().min(1).max(100) });
export type CreateWorkspaceRequest = z.infer<typeof CreateWorkspaceRequest>;

export type AccessTokenResponse = { accessToken: string; expiresIn: number };

export const UpdateWorkspaceRequest = z.object({ name: z.string().trim().min(1).max(100) });
export type UpdateWorkspaceRequest = z.infer<typeof UpdateWorkspaceRequest>;

export type WorkspaceResponse = {
  id: string;
  name: string;
  role: string;
  permissions: Permission[];
};

export type MeResponse = {
  id: string;
  email: string;
  firstName: string | null;
  lastName: string | null;
  workspaces: WorkspaceResponse[];
};
