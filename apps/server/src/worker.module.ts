import { Module } from '@nestjs/common';
import { businessModules } from './modules.js';
import { PlatformModule } from './platform.module.js';

@Module({ imports: [PlatformModule, ...businessModules] })
export class WorkerModule {}
