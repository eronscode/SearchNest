import { fileURLToPath } from 'node:url';
import { DataSource } from 'typeorm';
import { SnakeNamingStrategy } from 'typeorm-naming-strategies';
import type { ModuleDatabase } from './module-database.js';

export const MIGRATIONS_TABLE = 'migrations';

export function createModuleDataSource(url: string, database: ModuleDatabase): DataSource {
  return new DataSource({
    type: 'postgres',
    url,
    schema: database.schema,
    entities: database.entities,
    migrations: [`${fileURLToPath(database.migrationsDir)}*.{js,ts}`],
    migrationsTableName: MIGRATIONS_TABLE,
    namingStrategy: new SnakeNamingStrategy(),
    synchronize: false,
  });
}
