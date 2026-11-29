import { z } from 'zod';

const ConfigSchema = z.object({
  NODE_ENV: z.string().default('development'),
  DATABASE_URL: z.url(),
  REDIS_URL: z.url(),
  OPENSEARCH_URL: z.url(),
  OPENSEARCH_INDEX_PREFIX: z
    .string()
    .regex(/^[a-z0-9][a-z0-9_-]*$/)
    .default('searchnest'),
  API_PORT: z.coerce.number().int().positive().default(3000),
  TRUST_PROXY: z.coerce.number().int().min(0).default(0),
  DASHBOARD_URL: z.url().default('http://localhost:5173'),
  JWT_SECRET: z.string().min(32),
  AWS_REGION: z.string().optional(),
  SQS_WRITES_QUEUE_URL: z.string().optional(),
  SQS_EMAILS_QUEUE_URL: z.string().optional(),
  S3_UPLOADS_BUCKET: z.string().optional(),
  S3_PUBLIC_ENDPOINT: z.preprocess((value) => value || undefined, z.url().optional()),
  S3_FORCE_PATH_STYLE: z
    .enum(['true', 'false'])
    .default('false')
    .transform((value) => value === 'true'),
  MAX_UPLOAD_BYTES: z.coerce
    .number()
    .int()
    .positive()
    .default(200 * 1024 * 1024),
  EMAIL_PROVIDER: z.enum(['ses', 'resend', 'smtp', 'log']).default('log'),
  RESEND_API_KEY: z.string().optional(),
  SMTP_URL: z.string().optional(),
  EMAIL_FROM: z.string().default('SearchNest <noreply@searchnest.dev>'),
});

export type Config = {
  production: boolean;
  databaseUrl: string;
  redisUrl: string;
  opensearchUrl: string;
  opensearchIndexPrefix: string;
  maxUploadBytes: number;
  apiPort: number;
  trustedProxies: number;
  dashboardUrl: string;
  jwtSecret: string;
  aws: {
    region?: string;
    writesQueueUrl?: string;
    emailsQueueUrl?: string;
    uploadsBucket?: string;
    s3PublicEndpoint?: string;
    s3ForcePathStyle: boolean;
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
    opensearchIndexPrefix: parsed.OPENSEARCH_INDEX_PREFIX,
    maxUploadBytes: parsed.MAX_UPLOAD_BYTES,
    apiPort: parsed.API_PORT,
    trustedProxies: parsed.TRUST_PROXY,
    dashboardUrl: parsed.DASHBOARD_URL,
    jwtSecret: parsed.JWT_SECRET,
    aws: {
      region: parsed.AWS_REGION,
      writesQueueUrl: parsed.SQS_WRITES_QUEUE_URL || undefined,
      emailsQueueUrl: parsed.SQS_EMAILS_QUEUE_URL,
      uploadsBucket: parsed.S3_UPLOADS_BUCKET || undefined,
      s3PublicEndpoint: parsed.S3_PUBLIC_ENDPOINT,
      s3ForcePathStyle: parsed.S3_FORCE_PATH_STYLE,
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
