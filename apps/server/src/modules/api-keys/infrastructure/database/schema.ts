import type { ModuleDatabase } from '@/platform/database/module-database.js';

export const apiKeysDatabase: ModuleDatabase = {
  schema: 'api_keys',
  entities: [],
  migrationsDir: new URL('./migrations/', import.meta.url),
};
