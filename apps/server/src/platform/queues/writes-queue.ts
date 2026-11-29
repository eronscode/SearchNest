import { SQSClient } from '@aws-sdk/client-sqs';
import { Global, Module } from '@nestjs/common';
import type { Config } from '@/platform/config/config.js';
import { CONFIG } from '@/platform/config/config.module.js';
import { type Queue, unavailableQueue } from './queue.js';
import { SqsQueue } from './sqs/sqs.queue.js';

export const WRITES_QUEUE = Symbol('WRITES_QUEUE');

@Global()
@Module({
  providers: [
    {
      provide: WRITES_QUEUE,
      inject: [CONFIG],
      useFactory: (config: Config): Queue =>
        config.aws.writesQueueUrl
          ? new SqsQueue(new SQSClient({ region: config.aws.region }), config.aws.writesQueueUrl)
          : unavailableQueue('SQS_WRITES_QUEUE_URL is not set'),
    },
  ],
  exports: [WRITES_QUEUE],
})
export class WritesQueueModule {}
