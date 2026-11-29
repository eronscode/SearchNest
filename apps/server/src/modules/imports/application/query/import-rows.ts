import type { EntityManager, SelectQueryBuilder } from 'typeorm';
import { ImportEntity } from '@/modules/imports/infrastructure/database/entity/import.entity.js';
import { UploadEntity } from '@/modules/imports/infrastructure/database/entity/upload.entity.js';

export const ImportRows = {
  withUpload(manager: EntityManager): SelectQueryBuilder<ImportEntity> {
    return manager
      .createQueryBuilder(ImportEntity, 'import')
      .leftJoinAndMapOne('import.upload', UploadEntity, 'upload', 'upload.id = import.upload_id');
  },
};
