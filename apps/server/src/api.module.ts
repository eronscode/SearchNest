import { Module } from '@nestjs/common';
import { HttpModule } from '@/platform/http/http.module.js';
import { businessModules } from './modules.js';
import { PlatformModule } from './platform.module.js';

@Module({ imports: [PlatformModule, HttpModule, ...businessModules] })
export class ApiModule {}
