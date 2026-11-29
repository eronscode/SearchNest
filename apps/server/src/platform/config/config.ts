import { z } from 'zod';

const ConfigSchema = z.object({
  NODE_ENV: z.string().default('development'),
  DATABASE_URL: z.url(),
  REDIS_URL: z.url(),
  OPENSEARCH_URL: z.url(),
  API_PORT: z.coerce.number().int().positive().default(3000),
  TRUST_PROXY: z.coerce.number().int().min(0).default(0),
  DASHBOARD_URL: z.url().default('http://localhost:5173'),
  JWT_SECRET: z.string().min(32),
  AWS_REGION: z.string().optional(),
  SQS_WRITES_QUEUE_URL: z.string().optional(),
  SQS_EMAILS_QUEUE_URL: z.string().optional(),
  S3_UPLOADS_BUCKET: z.string().optional(),
  EMAIL_PROVIDER: z.enum(['ses', 'resend', 'smtp', 'log']).default('log'),
  RESEND_API_KEY: z.string().optional(),
  SMTP_URL: z.string().optional(),
  EMAIL_FROM: z.string().default('Searchnest <noreply@searchnest.dev>'),
});

export type Config = {
  production: boolean;
  databaseUrl: string;
  redisUrl: string;
  opensearchUrl: string;
  apiPort: number;
  trustedProxies: number;
  dashboardUrl: string;
  jwtSecret: string;
  aws: {
    region?: string;
    writesQueueUrl?: string;
    emailsQueueUrl?: string;
    uploadsBucket?: string;
  };
  email: {
    provider: 'ses' | 'resend' | 'smtp' | 'log';
    resendApiKey?: string;
    smtpUrl?: string;
    from: string;
  };
};

export function loadConfig(env: NodeJS.ProcessEnv = process.env): Config {
  const parsed = ConfigSchema.parse(env);
  return {
    production: parsed.NODE_ENV === 'production',
    databaseUrl: parsed.DATABASE_URL,
    redisUrl: parsed.REDIS_URL,
    opensearchUrl: parsed.OPENSEARCH_URL,
    apiPort: parsed.API_PORT,
    trustedProxies: parsed.TRUST_PROXY,
    dashboardUrl: parsed.DASHBOARD_URL,
    jwtSecret: parsed.JWT_SECRET,
    aws: {
      region: parsed.AWS_REGION,
      writesQueueUrl: parsed.SQS_WRITES_QUEUE_URL,
      emailsQueueUrl: parsed.SQS_EMAILS_QUEUE_URL,
      uploadsBucket: parsed.S3_UPLOADS_BUCKET,
    },
    email: {
      provider: parsed.EMAIL_PROVIDER,
      resendApiKey: parsed.RESEND_API_KEY,
      smtpUrl: parsed.SMTP_URL,
      from: parsed.EMAIL_FROM,
    },
  };
}

export function loadEnvFile(): void {
  try {
    process.loadEnvFile();
  } catch {
    // No .env file: rely on the environment.
  }
}
