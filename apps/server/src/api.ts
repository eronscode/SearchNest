import type { NestExpressApplication } from '@nestjs/platform-express';
import cookieParser from 'cookie-parser';
import type { Config } from '@/platform/config/config.js';
import { CONFIG } from '@/platform/config/config.module.js';

const MAX_REQUEST_BODY = '1mb';

export function configureApi(app: NestExpressApplication): Config {
  const config = app.get<Config>(CONFIG);
  app.set('trust proxy', config.trustedProxies);
  app.setGlobalPrefix('v1');
  app.useBodyParser('json', { limit: MAX_REQUEST_BODY });
  app.use(cookieParser());
  app.enableCors({ origin: config.dashboardUrl, credentials: true });
  app.enableShutdownHooks();
  return config;
}
