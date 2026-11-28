import type { ModuleDatabase } from '@/platform/database/module-database.js';

export const accountsDatabase: ModuleDatabase = {
  schema: 'accounts',
  entities: [],
  migrationsDir: new URL('./migrations/', import.meta.url),
};
