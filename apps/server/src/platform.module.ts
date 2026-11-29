import { Module } from '@nestjs/common';
import { CqrsModule } from '@nestjs/cqrs';
import { CacheModule } from '@/platform/cache/cache.module.js';
import { ConfigModule } from '@/platform/config/config.module.js';
import { DatabaseModule } from '@/platform/database/database.module.js';
import { EmailModule } from '@/platform/email/email.module.js';
import { EventsModule } from '@/platform/events/events.module.js';
import { OpenSearchModule } from '@/platform/opensearch/opensearch.module.js';
import { WritesQueueModule } from '@/platform/queues/writes-queue.js';
import { StorageModule } from '@/platform/storage/storage.module.js';
import { moduleDatabases } from './modules.js';

@Module({
  imports: [
    CqrsModule.forRoot(),
    ConfigModule,
    DatabaseModule.forRoot(Object.values(moduleDatabases)),
    OpenSearchModule,
    CacheModule,
    EventsModule,
    EmailModule,
    WritesQueueModule,
    StorageModule,
  ],
})
export class PlatformModule {}
