import type { DynamicModule } from '@nestjs/common';
import { Global, Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { SnakeNamingStrategy } from 'typeorm-naming-strategies';
import type { Config } from '@/platform/config/config.js';
import { CONFIG } from '@/platform/config/config.module.js';
import type { ModuleDatabase } from './module-database.js';
import { Transactions } from './transactions.js';

@Global()
@Module({})
export class DatabaseModule {
  static forRoot(databases: readonly ModuleDatabase[]): DynamicModule {
    return {
      module: DatabaseModule,
      imports: [
        TypeOrmModule.forRootAsync({
          inject: [CONFIG],
          useFactory: (config: Config) => ({
            type: 'postgres',
            url: config.databaseUrl,
            entities: databases.flatMap((database) => database.entities as never[]),
            namingStrategy: new SnakeNamingStrategy(),
            synchronize: false,
            migrationsRun: false,
          }),
        }),
      ],
      providers: [Transactions],
      exports: [Transactions],
    };
  }
}
