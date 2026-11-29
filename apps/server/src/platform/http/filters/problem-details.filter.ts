import {
  type ArgumentsHost,
  Catch,
  type ExceptionFilter,
  HttpException,
  HttpStatus,
  Inject,
  Logger,
} from '@nestjs/common';
import type { Request, Response } from 'express';
import type { Config } from '@/platform/config/config.js';
import { CONFIG } from '@/platform/config/config.module.js';
import type { ProblemDetails } from '@searchnest/contracts';
import { AppError, type AppErrorKind } from '@/shared/errors/app-error.js';
import { newId } from '@/shared/ids.js';

const KINDS: Record<AppErrorKind, { status: HttpStatus; title: string }> = {
  bad_request: { status: HttpStatus.BAD_REQUEST, title: 'The request is not valid' },
  validation: { status: HttpStatus.UNPROCESSABLE_ENTITY, title: 'Some fields are invalid' },
  unauthenticated: { status: HttpStatus.UNAUTHORIZED, title: 'You are not signed in' },
  forbidden: { status: HttpStatus.FORBIDDEN, title: 'You are not allowed to do this' },
  not_found: { status: HttpStatus.NOT_FOUND, title: 'Not found' },
  conflict: { status: HttpStatus.CONFLICT, title: 'This conflicts with the current state' },
  gone: { status: HttpStatus.GONE, title: 'This is no longer available' },
};

const HTTP_PROBLEMS: Record<number, { code: string; title: string; detail: string }> = {
  400: {
    code: 'malformed_request',
    title: 'The request is not valid',
    detail: 'The request could not be read. Check that the body is valid JSON.',
  },
  401: { code: 'unauthenticated', title: 'You are not signed in', detail: 'Sign in to continue' },
  403: {
    code: 'forbidden',
    title: 'You are not allowed to do this',
    detail: 'You are not allowed to do this',
  },
  404: { code: 'not_found', title: 'Not found', detail: 'There is nothing at this address' },
  413: {
    code: 'payload_too_large',
    title: 'The request is too large',
    detail: 'Requests can be at most 1 MiB',
  },
  429: {
    code: 'rate_limited',
    title: 'Too many requests',
    detail: 'Too many attempts. Try again later.',
  },
};

const TYPE_BASE = 'https://searchnest.dev/problems/';

@Catch()
export class ProblemDetailsFilter implements ExceptionFilter {
  private readonly logger = new Logger('Http');

  constructor(@Inject(CONFIG) private readonly config: Config) {}

  catch(exception: unknown, host: ArgumentsHost): void {
    const http = host.switchToHttp();
    const request = http.getRequest<Request>();
    const response = http.getResponse<Response>();
    const errorId = newId();
    const problem = this.toProblem(exception);

    if (problem.status >= 500) {
      this.logger.error(
        `${errorId} ${request.method} ${request.originalUrl} → ${problem.status}`,
        exception instanceof Error ? exception.stack : String(exception),
      );
    }

    response
      .status(problem.status)
      .type('application/problem+json')
      .json({
        type: `${TYPE_BASE}${problem.code}`,
        ...problem,
        instance: request.originalUrl.split('?')[0] ?? request.originalUrl,
        errorId,
      } satisfies ProblemDetails);
  }

  private toProblem(
    exception: unknown,
  ): Pick<ProblemDetails, 'title' | 'status' | 'detail' | 'code' | 'errors'> {
    if (exception instanceof AppError) {
      const { status, title } = KINDS[exception.kind];
      return {
        status,
        title,
        detail: exception.message,
        code: exception.code,
        ...(exception.errors && { errors: exception.errors }),
      };
    }

    if (exception instanceof HttpException) {
      const status = exception.getStatus();
      const known = HTTP_PROBLEMS[status];
      return {
        status,
        title: known?.title ?? 'The request failed',
        detail: known?.detail ?? exception.message,
        code: known?.code ?? `http_${status}`,
      };
    }

    return {
      status: HttpStatus.INTERNAL_SERVER_ERROR,
      title: 'Something went wrong',
      detail:
        this.config.production || !(exception instanceof Error)
          ? 'Something went wrong on our side. Try again later.'
          : exception.message,
      code: 'internal_error',
    };
  }
}
