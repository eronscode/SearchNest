import { Module } from '@nestjs/common';
import { ImportsController } from './api/http/controller/imports.controller.js';
import { UploadsController } from './api/http/controller/uploads.controller.js';
import { OutboxRelayJob } from './api/jobs/outbox-relay.job.js';
import { WritesConsumer } from './api/jobs/writes.consumer.js';
import { CreateUploadHandler } from './application/command/create-upload/create-upload.handler.js';
import { ProcessImportHandler } from './application/command/process-import/process-import.handler.js';
import { DeleteIndexHandler } from './application/command/delete-index/delete-index.handler.js';
import { ChangeFieldsHandler } from './application/command/change-fields/change-fields.handler.js';
import { QueueIndexJobHandler } from './application/command/queue-index-job/queue-index-job.handler.js';
import { RunIndexJobHandler } from './application/command/run-index-job/run-index-job.handler.js';
import { StartImportHandler } from './application/command/start-import/start-import.handler.js';
import { GetImportHandler } from './application/query/get-import/get-import.handler.js';
import { GetRejectedFileHandler } from './application/query/get-rejected-file/get-rejected-file.handler.js';
import { ListImportsHandler } from './application/query/list-imports/list-imports.handler.js';
import { ListLatestImportsHandler } from './application/query/list-latest-imports/list-latest-imports.handler.js';
import { ListRejectedRecordsHandler } from './application/query/list-rejected-records/list-rejected-records.handler.js';
import {
  IMPORT_REPOSITORY,
  OUTBOX_REPOSITORY,
  REJECTED_RECORD_REPOSITORY,
  UPLOAD_REPOSITORY,
} from './imports.tokens.js';
import { ImportRepositoryImpl } from './infrastructure/database/repository/import.repository.js';
import { OutboxRepositoryImpl } from './infrastructure/database/repository/outbox.repository.js';
import { RejectedRecordRepositoryImpl } from './infrastructure/database/repository/rejected-record.repository.js';
import { UploadRepositoryImpl } from './infrastructure/database/repository/upload.repository.js';
import { RejectedFiles } from './infrastructure/files/rejected-files.js';
import { OutboxRelay } from './infrastructure/outbox/outbox-relay.js';
import { RecordReaders } from './infrastructure/parsing/record-readers.js';

@Module({
  controllers: [UploadsController, ImportsController],
  providers: [
    CreateUploadHandler,
    StartImportHandler,
    ProcessImportHandler,
    RunIndexJobHandler,
    QueueIndexJobHandler,
    ChangeFieldsHandler,
    DeleteIndexHandler,
    ListImportsHandler,
    GetImportHandler,
    ListLatestImportsHandler,
    ListRejectedRecordsHandler,
    GetRejectedFileHandler,
    { provide: UPLOAD_REPOSITORY, useClass: UploadRepositoryImpl },
    { provide: IMPORT_REPOSITORY, useClass: ImportRepositoryImpl },
    { provide: REJECTED_RECORD_REPOSITORY, useClass: RejectedRecordRepositoryImpl },
    { provide: OUTBOX_REPOSITORY, useClass: OutboxRepositoryImpl },
    RecordReaders,
    RejectedFiles,
  ],
})
export class ImportsModule {}

@Module({ providers: [OutboxRelay, OutboxRelayJob, WritesConsumer] })
export class ImportsJobsModule {}
