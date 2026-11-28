import { createParamDecorator, type ExecutionContext } from '@nestjs/common';
import type { AuthRequest, WorkspaceContext } from './auth-request.js';

export const CurrentWorkspace = createParamDecorator(
  (_: unknown, context: ExecutionContext): WorkspaceContext =>
    context.switchToHttp().getRequest<AuthRequest>().workspace!,
);
