import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { Client } from 'pg';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { moduleDatabases } from '@/modules.js';
import type { ModuleDatabase } from '@/platform/database/module-database.js';
import {
  pendingSchemaChanges,
  revertLastMigration,
  runMigrations,
} from '@/platform/database/migrations.js';

const url = process.env.DATABASE_URL!;

describe('module migrations', () => {
  const client = new Client({ connectionString: url });

  beforeAll(() => client.connect());
  afterAll(() => client.end());

  it('gives every module its own schema with its own migration history table', async () => {
    await runMigrations(url, Object.values(moduleDatabases));

    const { rows } = await client.query<{ table_schema: string }>(
      `SELECT table_schema FROM information_schema.tables WHERE table_name = 'migrations'`,
    );
    const schemasWithHistory = rows.map((row) => row.table_schema);

    for (const { schema } of Object.values(moduleDatabases)) {
      expect(schemasWithHistory).toContain(schema);
    }
    expect(schemasWithHistory).not.toContain('public');
  });

  it('reports no entity changes when entities and tables match', async () => {
    for (const database of Object.values(moduleDatabases)) {
      expect((await pendingSchemaChanges(url, database)).up).toEqual([]);
    }
  });

  describe('a module with a migration file', () => {
    const migrationsDir = new URL('./.tmp-migrations/', import.meta.url);
    const database: ModuleDatabase = {
      schema: 'migrations_test',
      entities: [],
      migrationsDir,
    };

    beforeAll(async () => {
      await client.query('DROP SCHEMA IF EXISTS migrations_test CASCADE');
      mkdirSync(migrationsDir, { recursive: true });
      writeFileSync(
        new URL('1700000000000-create-things.ts', migrationsDir),
        `import type { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateThings1700000000000 implements MigrationInterface {
  name = 'CreateThings1700000000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('CREATE TABLE "migrations_test"."things" ("id" uuid PRIMARY KEY)');
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('DROP TABLE "migrations_test"."things"');
  }
}
`,
      );
    });

    afterAll(async () => {
      rmSync(fileURLToPath(migrationsDir), { recursive: true, force: true });
      await client.query('DROP SCHEMA IF EXISTS migrations_test CASCADE');
    });

    const thingsTableExists = async () =>
      (await client.query(`SELECT to_regclass('migrations_test.things') AS t`)).rows[0].t !== null;

    it('applies it once, then reverts it', async () => {
      expect(await runMigrations(url, [database])).toEqual([
        'migrations_test: CreateThings1700000000000',
      ]);
      expect(await thingsTableExists()).toBe(true);
      expect(await runMigrations(url, [database])).toEqual([]);

      expect(await revertLastMigration(url, database)).toBe('CreateThings1700000000000');
      expect(await thingsTableExists()).toBe(false);
      expect(await revertLastMigration(url, database)).toBeUndefined();
    });
  });
});
