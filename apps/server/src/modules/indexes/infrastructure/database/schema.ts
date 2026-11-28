import type { ModuleDatabase } from '@/platform/database/module-database.js';

export const indexesDatabase: ModuleDatabase = {
  schema: 'indexes',
  entities: [],
  migrationsDir: new URL('./migrations/', import.meta.url),
};
