import { SESv2Client } from '@aws-sdk/client-sesv2';
import { SQSClient } from '@aws-sdk/client-sqs';
import { Global, Logger, Module } from '@nestjs/common';
import { createTransport } from 'nodemailer';
import type { Config } from '@/platform/config/config.js';
import { CONFIG } from '@/platform/config/config.module.js';
import type { Queue } from '@/platform/queues/queue.js';
import { SqsQueue } from '@/platform/queues/sqs/sqs.queue.js';
import { EMAILS_QUEUE, EmailQueue } from './email-queue.js';
import { EMAIL_PROVIDER, EmailWorker } from './email-worker.js';
import type { EmailProvider } from './providers/email-provider.js';
import { LogEmailProvider } from './providers/log/log.provider.js';
import { ResendEmailProvider } from './providers/resend/resend.provider.js';
import { SesEmailProvider } from './providers/ses/ses.provider.js';
import { SmtpEmailProvider } from './providers/smtp/smtp.provider.js';

const missingQueue: Queue = {
  send: () => Promise.reject(new Error('SQS_EMAILS_QUEUE_URL is not set')),
  receive: () => Promise.reject(new Error('SQS_EMAILS_QUEUE_URL is not set')),
  delete: () => Promise.reject(new Error('SQS_EMAILS_QUEUE_URL is not set')),
};

const emailsQueueProvider = {
  provide: EMAILS_QUEUE,
  inject: [CONFIG],
  useFactory: (config: Config): Queue =>
    config.aws.emailsQueueUrl
      ? new SqsQueue(new SQSClient({ region: config.aws.region }), config.aws.emailsQueueUrl)
      : missingQueue,
};

const emailProviderProvider = {
  provide: EMAIL_PROVIDER,
  inject: [CONFIG],
  useFactory: (config: Config): EmailProvider => {
    switch (config.email.provider) {
      case 'ses':
        return new SesEmailProvider(
          new SESv2Client({ region: config.aws.region }),
          config.email.from,
        );
      case 'resend':
        if (!config.email.resendApiKey) throw new Error('RESEND_API_KEY is not set');
        return new ResendEmailProvider(config.email.resendApiKey, config.email.from);
      case 'smtp':
        if (!config.email.smtpUrl) throw new Error('SMTP_URL is not set');
        return new SmtpEmailProvider(createTransport(config.email.smtpUrl), config.email.from);
      case 'log':
        return new LogEmailProvider(new Logger('Email'));
    }
  },
};

@Global()
@Module({
  providers: [emailsQueueProvider, EmailQueue],
  exports: [EmailQueue],
})
export class EmailModule {}

@Module({
  providers: [emailsQueueProvider, emailProviderProvider, EmailWorker],
})
export class EmailWorkerModule {}
