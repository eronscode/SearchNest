import { type CanActivate, type ExecutionContext, Inject, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import type { AuthRequest } from '@/platform/http/auth/auth-request.js';
import { UnauthenticatedError } from '@/platform/http/auth/auth.errors.js';
import { ACCESS_TOKEN_VERIFIER, type AccessTokenVerifier } from '@/platform/http/auth/ports.js';
import { IS_PUBLIC } from '@/platform/http/auth/public.decorator.js';

@Injectable()
export class AuthenticationGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    @Inject(ACCESS_TOKEN_VERIFIER) private readonly verifier: AccessTokenVerifier,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (isPublic) return true;

    const request = context.switchToHttp().getRequest<AuthRequest>();
    const [scheme, token] = (request.headers.authorization ?? '').split(' ');
    const member = scheme === 'Bearer' && token ? await this.verifier.verify(token) : undefined;
    if (!member) throw new UnauthenticatedError();

    request.member = member;
    return true;
  }
}
