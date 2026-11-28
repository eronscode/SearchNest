import type { DataSource } from 'typeorm';
import { createModuleDataSource, MIGRATIONS_TABLE } from './data-source.js';
import type { ModuleDatabase } from './module-database.js';

export type SchemaChanges = { up: string[]; down: string[] };

async function withDataSource<T>(
  url: string,
  database: ModuleDatabase,
  work: (dataSource: DataSource) => Promise<T>,
): Promise<T> {
  const dataSource = await connect(url, database);
  try {
    return await work(dataSource);
  } finally {
    await dataSource.destroy();
  }
}

async function connect(url: string, database: ModuleDatabase): Promise<DataSource> {
  const dataSource = await createModuleDataSource(url, database).initialize();
  await dataSource.query(`CREATE SCHEMA IF NOT EXISTS "${database.schema}"`);
  return dataSource;
}

export async function runMigrations(
  url: string,
  databases: readonly ModuleDatabase[],
): Promise<string[]> {
  const applied: string[] = [];
  for (const database of databases) {
    const migrations = await withDataSource(url, database, (dataSource) =>
      dataSource.runMigrations({ transaction: 'each' }),
    );
    applied.push(...migrations.map((migration) => `${database.schema}: ${migration.name}`));
  }
  return applied;
}

export async function revertLastMigration(
  url: string,
  database: ModuleDatabase,
): Promise<string | undefined> {
  return withDataSource(url, database, async (dataSource) => {
    const [last] = await dataSource.query<{ name: string }[]>(
      `SELECT name FROM "${database.schema}"."${MIGRATIONS_TABLE}" ORDER BY id DESC LIMIT 1`,
    );
    if (!last) return undefined;
    await dataSource.undoLastMigration({ transaction: 'all' });
    return last.name;
  });
}

export async function pendingSchemaChanges(
  url: string,
  database: ModuleDatabase,
): Promise<SchemaChanges> {
  return withDataSource(url, database, async (dataSource) => {
    const { upQueries, downQueries } = await dataSource.driver.createSchemaBuilder().log();
    return {
      up: upQueries.map((query) => query.query),
      down: downQueries.reverse().map((query) => query.query),
    };
  });
}
