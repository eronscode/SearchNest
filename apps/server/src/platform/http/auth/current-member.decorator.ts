import { createParamDecorator, type ExecutionContext } from '@nestjs/common';
import type { AuthenticatedMember, AuthRequest } from './auth-request.js';

export const CurrentMember = createParamDecorator(
  (_: unknown, context: ExecutionContext): AuthenticatedMember =>
    context.switchToHttp().getRequest<AuthRequest>().member!,
);
