import type { ModuleDatabase } from '@/platform/database/module-database.js';
import { FieldEntity } from './entity/field.entity.js';
import { IndexEntity } from './entity/index.entity.js';

export const indexesDatabase: ModuleDatabase = {
  schema: 'indexes',
  entities: [IndexEntity, FieldEntity],
  migrationsDir: new URL('./migrations/', import.meta.url),
};
