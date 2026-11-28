import type { ModuleDatabase } from '@/platform/database/module-database.js';

export const importsDatabase: ModuleDatabase = {
  schema: 'imports',
  entities: [],
  migrationsDir: new URL('./migrations/', import.meta.url),
};
