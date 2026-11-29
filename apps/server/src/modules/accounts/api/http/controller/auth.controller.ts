import { Body, Controller, HttpCode, HttpStatus, Inject, Post, Req, Res } from '@nestjs/common';
import { CommandBus } from '@nestjs/cqrs';
import { hours, minutes, Throttle } from '@nestjs/throttler';
import {
  type AccessTokenResponse,
  LogInRequest,
  PasswordResetRequest,
  ResetPasswordRequest,
  SignUpRequest,
  VerificationEmailRequest,
  VerifyEmailRequest,
} from '@searchnest/contracts';
import type { Request, Response } from 'express';
import type { Config } from '@/platform/config/config.js';
import { CONFIG } from '@/platform/config/config.module.js';
import { Public } from '@/platform/http/auth/public.decorator.js';
import { ZodValidationPipe } from '@/platform/http/validation/zod-validation.pipe.js';
import { LogInCommand } from '@/modules/accounts/application/command/log-in/log-in.command.js';
import { LogOutCommand } from '@/modules/accounts/application/command/log-out/log-out.command.js';
import { RequestPasswordResetCommand } from '@/modules/accounts/application/command/request-password-reset/request-password-reset.command.js';
import { ResetPasswordCommand } from '@/modules/accounts/application/command/reset-password/reset-password.command.js';
import { RefreshSessionCommand } from '@/modules/accounts/application/command/refresh-session/refresh-session.command.js';
import { SendVerificationEmailCommand } from '@/modules/accounts/application/command/send-verification-email/send-verification-email.command.js';
import { SignUpCommand } from '@/modules/accounts/application/command/sign-up/sign-up.command.js';
import { VerifyEmailCommand } from '@/modules/accounts/application/command/verify-email/verify-email.command.js';
import type { IssuedTokens } from '@/modules/accounts/infrastructure/security/session-token-issuer.js';
import {
  clearRefreshCookie,
  readRefreshCookie,
  setRefreshCookie,
} from '@/modules/accounts/api/http/cookie/refresh-token.cookie.js';

@Public()
@Controller('auth')
export class AuthController {
  constructor(
    private readonly commandBus: CommandBus,
    @Inject(CONFIG) private readonly config: Config,
  ) {}

  @Post('sign-up')
  @HttpCode(HttpStatus.ACCEPTED)
  @Throttle({ ip: { limit: 20, ttl: hours(1) }, email: { limit: 5, ttl: hours(1) } })
  async signUp(@Body(new ZodValidationPipe(SignUpRequest)) body: SignUpRequest): Promise<void> {
    await this.commandBus.execute(new SignUpCommand(body.email, body.password));
  }

  @Post('verify-email')
  @HttpCode(HttpStatus.NO_CONTENT)
  async verifyEmail(
    @Body(new ZodValidationPipe(VerifyEmailRequest)) body: VerifyEmailRequest,
  ): Promise<void> {
    await this.commandBus.execute(new VerifyEmailCommand(body.token));
  }

  @Post('verification-email')
  @HttpCode(HttpStatus.ACCEPTED)
  @Throttle({ ip: { limit: 20, ttl: hours(1) }, email: { limit: 3, ttl: hours(1) } })
  async sendVerificationEmail(
    @Body(new ZodValidationPipe(VerificationEmailRequest)) body: VerificationEmailRequest,
  ): Promise<void> {
    await this.commandBus.execute(new SendVerificationEmailCommand(body.email));
  }

  @Post('password-reset')
  @HttpCode(HttpStatus.ACCEPTED)
  @Throttle({ ip: { limit: 20, ttl: hours(1) }, email: { limit: 3, ttl: hours(1) } })
  async requestPasswordReset(
    @Body(new ZodValidationPipe(PasswordResetRequest)) body: PasswordResetRequest,
  ): Promise<void> {
    await this.commandBus.execute(new RequestPasswordResetCommand(body.email));
  }

  @Post('reset-password')
  @HttpCode(HttpStatus.NO_CONTENT)
  @Throttle({ ip: { limit: 20, ttl: hours(1) } })
  async resetPassword(
    @Body(new ZodValidationPipe(ResetPasswordRequest)) body: ResetPasswordRequest,
  ): Promise<void> {
    await this.commandBus.execute(new ResetPasswordCommand(body.token, body.password));
  }

  @Post('log-in')
  @HttpCode(HttpStatus.OK)
  @Throttle({ ip: { limit: 50, ttl: minutes(15) }, email: { limit: 10, ttl: minutes(15) } })
  async logIn(
    @Body(new ZodValidationPipe(LogInRequest)) body: LogInRequest,
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
  ): Promise<AccessTokenResponse> {
    const tokens = await this.commandBus.execute(
      new LogInCommand(body.email, body.password, {
        ip: request.ip ?? 'unknown',
        userAgent: request.get('user-agent') ?? null,
      }),
    );
    return this.respond(response, tokens);
  }

  @Post('refresh')
  @HttpCode(HttpStatus.OK)
  async refresh(
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
  ): Promise<AccessTokenResponse> {
    try {
      const tokens = await this.commandBus.execute(
        new RefreshSessionCommand(readRefreshCookie(request)),
      );
      return this.respond(response, tokens);
    } catch (error) {
      clearRefreshCookie(response, this.config.production);
      throw error;
    }
  }

  @Post('log-out')
  @HttpCode(HttpStatus.NO_CONTENT)
  async logOut(
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
  ): Promise<void> {
    await this.commandBus.execute(new LogOutCommand(readRefreshCookie(request)));
    clearRefreshCookie(response, this.config.production);
  }

  private respond(response: Response, tokens: IssuedTokens): AccessTokenResponse {
    setRefreshCookie(
      response,
      tokens.refreshToken,
      tokens.refreshTokenExpiresAt,
      this.config.production,
    );
    return { accessToken: tokens.accessToken, expiresIn: tokens.expiresIn };
  }
}
