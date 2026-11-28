import { Module } from '@nestjs/common';
import { APP_FILTER } from '@nestjs/core';
import { ProblemDetailsFilter } from './filters/problem-details.filter.js';
import { ThrottlingModule } from './throttling/throttling.module.js';

@Module({
  imports: [ThrottlingModule],
  providers: [{ provide: APP_FILTER, useClass: ProblemDetailsFilter }],
})
export class HttpModule {}
