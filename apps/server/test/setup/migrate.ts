import { Client } from 'pg';
import { moduleDatabases } from '@/modules.js';
import { runMigrations } from '@/platform/database/migrations.js';

async function createDatabaseIfMissing(url: string): Promise<void> {
  const target = new URL(url);
  const name = decodeURIComponent(target.pathname.slice(1));
  const maintenance = new URL(url);
  maintenance.pathname = '/postgres';
  const client = new Client({ connectionString: maintenance.toString() });
  await client.connect();
  try {
    const existing = await client.query('SELECT 1 FROM pg_database WHERE datname = $1', [name]);
    if (existing.rowCount === 0) await client.query(`CREATE DATABASE "${name}"`);
  } finally {
    await client.end();
  }
}

export default async function setup(): Promise<void> {
  const url = process.env.DATABASE_URL!;
  await createDatabaseIfMissing(url);
  await runMigrations(url, Object.values(moduleDatabases));
}
