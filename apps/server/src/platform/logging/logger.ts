import { ConsoleLogger } from '@nestjs/common';

export function createLogger(context: string): ConsoleLogger {
  return new ConsoleLogger(context, { json: process.env.NODE_ENV === 'production' });
}
