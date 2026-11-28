import type { ModuleDatabase } from '@/platform/database/module-database.js';

export const insightsDatabase: ModuleDatabase = {
  schema: 'insights',
  entities: [],
  migrationsDir: new URL('./migrations/', import.meta.url),
};
