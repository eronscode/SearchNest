import { Module } from '@nestjs/common';
import { IndexesController } from './api/http/controller/indexes.controller.js';
import { DefineFieldsHandler } from './application/command/define-fields/define-fields.handler.js';
import { PrepareStorageHandler } from './application/command/prepare-storage/prepare-storage.handler.js';
import { CreateIndexHandler } from './application/command/create-index/create-index.handler.js';
import { RenameIndexHandler } from './application/command/rename-index/rename-index.handler.js';
import { WriteRecordsHandler } from './application/command/write-records/write-records.handler.js';
import { PrepareReplacementHandler } from './application/command/prepare-replacement/prepare-replacement.handler.js';
import { CompleteReplacementHandler } from './application/command/complete-replacement/complete-replacement.handler.js';
import { DiscardReplacementHandler } from './application/command/discard-replacement/discard-replacement.handler.js';
import { DeleteAllRecordsHandler } from './application/command/delete-all-records/delete-all-records.handler.js';
import { ClearStorageHandler } from './application/command/clear-storage/clear-storage.handler.js';
import { StartOverHandler } from './application/command/start-over/start-over.handler.js';
import { HideIndexHandler } from './application/command/hide-index/hide-index.handler.js';
import { PurgeIndexHandler } from './application/command/purge-index/purge-index.handler.js';
import { PlanFieldChangeHandler } from './application/command/plan-field-change/plan-field-change.handler.js';
import { PrepareFieldChangeHandler } from './application/command/prepare-field-change/prepare-field-change.handler.js';
import { RebuildRecordsHandler } from './application/command/rebuild-records/rebuild-records.handler.js';
import { CompleteFieldChangeHandler } from './application/command/complete-field-change/complete-field-change.handler.js';
import { GetIndexHandler } from './application/query/get-index/get-index.handler.js';
import { ListRecordsHandler } from './application/query/list-records/list-records.handler.js';
import { ListIndexesHandler } from './application/query/list-indexes/list-indexes.handler.js';
import { IndexRepositoryImpl } from './infrastructure/database/repository/index.repository.js';
import { RecordWriter } from './infrastructure/search/record-writer.js';
import { SearchIndexes } from './infrastructure/search/search-indexes.js';
import { INDEX_REPOSITORY } from './indexes.tokens.js';

@Module({
  controllers: [IndexesController],
  providers: [
    CreateIndexHandler,
    RenameIndexHandler,
    DefineFieldsHandler,
    PrepareStorageHandler,
    WriteRecordsHandler,
    PrepareReplacementHandler,
    CompleteReplacementHandler,
    DiscardReplacementHandler,
    DeleteAllRecordsHandler,
    StartOverHandler,
    ClearStorageHandler,
    HideIndexHandler,
    PurgeIndexHandler,
    PlanFieldChangeHandler,
    PrepareFieldChangeHandler,
    RebuildRecordsHandler,
    CompleteFieldChangeHandler,
    GetIndexHandler,
    ListRecordsHandler,
    ListIndexesHandler,
    { provide: INDEX_REPOSITORY, useClass: IndexRepositoryImpl },
    SearchIndexes,
    RecordWriter,
  ],
})
export class IndexesModule {}
