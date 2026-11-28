import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { loadEnvFile } from '@/platform/config/config.js';
import { createLogger } from '@/platform/logging/logger.js';
import { configureApi } from './api.js';
import { ApiModule } from './api.module.js';

async function main(): Promise<void> {
  loadEnvFile();
  const app = await NestFactory.create<NestExpressApplication>(ApiModule, {
    bodyParser: false,
    logger: createLogger('api'),
  });
  const config = configureApi(app);
  await app.listen(config.apiPort);
}

main().catch((error: unknown) => {
  createLogger('api').error(
    error instanceof Error ? (error.stack ?? error.message) : String(error),
  );
  process.exit(1);
});
