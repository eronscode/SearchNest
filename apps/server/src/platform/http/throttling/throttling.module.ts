import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { minutes, ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import type { Request } from 'express';
import type { Redis } from 'ioredis';
import { REDIS } from '@/platform/cache/redis.js';
import { RedisThrottlerStorage } from './redis-throttler.storage.js';

const emailInBody = (request: Request): string | undefined => {
  const email = (request.body as { email?: unknown } | undefined)?.email;
  return typeof email === 'string' ? email.trim().toLowerCase() : undefined;
};

@Module({
  imports: [
    ThrottlerModule.forRootAsync({
      inject: [REDIS],
      useFactory: (redis: Redis) => ({
        storage: new RedisThrottlerStorage(redis),
        throttlers: [
          { name: 'ip', ttl: minutes(1), limit: 300 },
          {
            name: 'email',
            ttl: minutes(15),
            limit: 1_000,
            skipIf: (context) => !emailInBody(context.switchToHttp().getRequest<Request>()),
            getTracker: (request) => emailInBody(request as Request) ?? '',
          },
        ],
      }),
    }),
  ],
  providers: [{ provide: APP_GUARD, useClass: ThrottlerGuard }],
})
export class ThrottlingModule {}
