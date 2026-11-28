import { z } from 'zod';

const ConfigSchema = z.object({
  DATABASE_URL: z.url(),
  REDIS_URL: z.url(),
  OPENSEARCH_URL: z.url(),
  API_PORT: z.coerce.number().int().positive().default(3000),
  AWS_REGION: z.string().optional(),
  SQS_WRITES_QUEUE_URL: z.string().optional(),
  S3_UPLOADS_BUCKET: z.string().optional(),
});

export type Config = {
  databaseUrl: string;
  redisUrl: string;
  opensearchUrl: string;
  apiPort: number;
  aws: { region?: string; writesQueueUrl?: string; uploadsBucket?: string };
};

export function loadConfig(env: NodeJS.ProcessEnv = process.env): Config {
  const parsed = ConfigSchema.parse(env);
  return {
    databaseUrl: parsed.DATABASE_URL,
    redisUrl: parsed.REDIS_URL,
    opensearchUrl: parsed.OPENSEARCH_URL,
    apiPort: parsed.API_PORT,
    aws: {
      region: parsed.AWS_REGION,
      writesQueueUrl: parsed.SQS_WRITES_QUEUE_URL,
      uploadsBucket: parsed.S3_UPLOADS_BUCKET,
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
