import type { CookieOptions, Request, Response } from 'express';

const NAME = 'searchnest_refresh';

const options = (secure: boolean): CookieOptions => ({
  httpOnly: true,
  secure,
  sameSite: 'lax',
  path: '/v1/auth',
});

export const readRefreshCookie = (request: Request): string | undefined =>
  (request.cookies as Record<string, string> | undefined)?.[NAME];

export const setRefreshCookie = (
  response: Response,
  token: string,
  expires: Date,
  secure: boolean,
): void => {
  response.cookie(NAME, token, { ...options(secure), expires });
};

export const clearRefreshCookie = (response: Response, secure: boolean): void => {
  response.clearCookie(NAME, options(secure));
};
