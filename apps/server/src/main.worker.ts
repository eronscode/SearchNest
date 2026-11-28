import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { loadEnvFile } from '@/platform/config/config.js';
import { createLogger } from '@/platform/logging/logger.js';
import { WorkerModule } from './worker.module.js';

async function main(): Promise<void> {
  loadEnvFile();
  const logger = createLogger('worker');
  const app = await NestFactory.createApplicationContext(WorkerModule, { logger });
  app.enableShutdownHooks();
  logger.log('Worker started');
}

main().catch((error: unknown) => {
  createLogger('worker').error(
    error instanceof Error ? (error.stack ?? error.message) : String(error),
  );
  process.exit(1);
});
