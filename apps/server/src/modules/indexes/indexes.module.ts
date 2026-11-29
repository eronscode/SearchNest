import { Module } from '@nestjs/common';
import { IndexesController } from './api/http/controller/indexes.controller.js';
import { ConfirmFieldsHandler } from './application/command/confirm-fields/confirm-fields.handler.js';
import { CreateIndexHandler } from './application/command/create-index/create-index.handler.js';
import { RenameIndexHandler } from './application/command/rename-index/rename-index.handler.js';
import { WriteRecordsHandler } from './application/command/write-records/write-records.handler.js';
import { GetIndexHandler } from './application/query/get-index/get-index.handler.js';
import { ListIndexesHandler } from './application/query/list-indexes/list-indexes.handler.js';
import { IndexRepositoryImpl } from './infrastructure/database/repository/index.repository.js';
import { UnknownFieldRepositoryImpl } from './infrastructure/database/repository/unknown-field.repository.js';
import { RecordWriter } from './infrastructure/search/record-writer.js';
import { SearchIndexes } from './infrastructure/search/search-indexes.js';
import { INDEX_REPOSITORY, UNKNOWN_FIELD_REPOSITORY } from './indexes.tokens.js';

@Module({
  controllers: [IndexesController],
  providers: [
    CreateIndexHandler,
    RenameIndexHandler,
    ConfirmFieldsHandler,
    WriteRecordsHandler,
    GetIndexHandler,
    ListIndexesHandler,
    { provide: INDEX_REPOSITORY, useClass: IndexRepositoryImpl },
    { provide: UNKNOWN_FIELD_REPOSITORY, useClass: UnknownFieldRepositoryImpl },
    SearchIndexes,
    RecordWriter,
  ],
})
export class IndexesModule {}
