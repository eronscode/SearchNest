import { Module } from '@nestjs/common';
import { EmailWorkerModule } from '@/platform/email/email.module.js';
import { businessModules, workerModules } from './modules.js';
import { PlatformModule } from './platform.module.js';

@Module({ imports: [PlatformModule, EmailWorkerModule, ...businessModules, ...workerModules] })
export class WorkerModule {}
