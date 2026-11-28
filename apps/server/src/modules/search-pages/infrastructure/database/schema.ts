import type { ModuleDatabase } from '@/platform/database/module-database.js';

export const searchPagesDatabase: ModuleDatabase = {
  schema: 'search_pages',
  entities: [],
  migrationsDir: new URL('./migrations/', import.meta.url),
};
