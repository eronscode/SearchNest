import type { ModuleDatabase } from '@/platform/database/module-database.js';
import { ImportEntity } from './entity/import.entity.js';
import { OutboxEntity } from './entity/outbox.entity.js';
import { RejectedRecordEntity } from './entity/rejected-record.entity.js';
import { UploadEntity } from './entity/upload.entity.js';

export const importsDatabase: ModuleDatabase = {
  schema: 'imports',
  entities: [UploadEntity, ImportEntity, RejectedRecordEntity, OutboxEntity],
  migrationsDir: new URL('./migrations/', import.meta.url),
};
