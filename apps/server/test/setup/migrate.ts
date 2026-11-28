import { moduleDatabases } from '@/modules.js';
import { runMigrations } from '@/platform/database/migrations.js';

export default async function setup(): Promise<void> {
  await runMigrations(process.env.DATABASE_URL!, Object.values(moduleDatabases));
}
