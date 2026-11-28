import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { ApiModule } from './api.module.js';
import type { Config } from '@/platform/config/config.js';
import { loadEnvFile } from '@/platform/config/config.js';
import { CONFIG } from '@/platform/config/config.module.js';
import { createLogger } from '@/platform/logging/logger.js';

const MAX_REQUEST_BODY = '1mb';

async function main(): Promise<void> {
  loadEnvFile();
  const app = await NestFactory.create<NestExpressApplication>(ApiModule, {
    bodyParser: false,
    logger: createLogger('api'),
  });
  app.useBodyParser('json', { limit: MAX_REQUEST_BODY });
  app.enableShutdownHooks();

  const config = app.get<Config>(CONFIG);
  await app.listen(config.apiPort);
}

void main();
