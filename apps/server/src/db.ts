import { execFileSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { moduleDatabases } from '@/modules.js';
import { loadConfig, loadEnvFile } from '@/platform/config/config.js';
import {
  pendingSchemaChanges,
  revertLastMigration,
  runMigrations,
} from '@/platform/database/migrations.js';
import { createLogger } from '@/platform/logging/logger.js';

const USAGE = `Usage:
  db migrate
  db revert <module>
  db create <module> <name>
  db generate <module> <name>

Modules: ${Object.keys(moduleDatabases).join(', ')}
Names are kebab-case, for example: create-members`;

const logger = createLogger('db');

function fail(message: string): never {
  logger.error(`${message}\n\n${USAGE}`);
  process.exit(1);
}

function moduleArg(moduleName: string | undefined) {
  const database = moduleName ? moduleDatabases[moduleName] : undefined;
  if (!moduleName || !database) fail(`Unknown module: ${moduleName ?? '(none)'}`);
  return { moduleName, database };
}

function nameArg(name: string | undefined): string {
  if (!name || !/^[a-z][a-z0-9]*(-[a-z0-9]+)*$/.test(name)) {
    fail(`Invalid migration name: ${name ?? '(none)'}`);
  }
  return name;
}

const escapeSql = (sql: string) =>
  sql.replaceAll('\\', '\\\\').replaceAll('`', '\\`').replaceAll('${', '\\${');

const queryLines = (queries: string[]) =>
  queries.map((sql) => `    await queryRunner.query(\`${escapeSql(sql)}\`);`).join('\n');

function writeMigration(moduleName: string, name: string, up: string[], down: string[]): void {
  const timestamp = Date.now();
  const className =
    name.replace(/(^|-)([a-z0-9])/g, (_, __, letter: string) => letter.toUpperCase()) + timestamp;
  const dir = new URL(
    `../src/modules/${moduleName}/infrastructure/database/migrations/`,
    import.meta.url,
  );
  const file = fileURLToPath(new URL(`${timestamp}-${name}.ts`, dir));

  mkdirSync(dir, { recursive: true });
  writeFileSync(
    file,
    `import type { MigrationInterface, QueryRunner } from 'typeorm';

export class ${className} implements MigrationInterface {
  name = '${className}';

  public async up(queryRunner: QueryRunner): Promise<void> {
${queryLines(up)}
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
${queryLines(down)}
  }
}
`,
  );
  execFileSync('pnpm', ['exec', 'prettier', '--write', '--log-level', 'warn', file]);
  logger.log(`Created ${file}`);
}

async function main(): Promise<void> {
  loadEnvFile();
  const [command, moduleName, name] = process.argv.slice(2);

  switch (command) {
    case 'migrate': {
      const applied = await runMigrations(loadConfig().databaseUrl, Object.values(moduleDatabases));
      logger.log(applied.length ? `Applied ${applied.join(', ')}` : 'No pending migrations');
      return;
    }
    case 'revert': {
      const { database } = moduleArg(moduleName);
      const reverted = await revertLastMigration(loadConfig().databaseUrl, database);
      logger.log(reverted ? `Reverted ${database.schema}: ${reverted}` : 'Nothing to revert');
      return;
    }
    case 'create': {
      const module = moduleArg(moduleName);
      writeMigration(module.moduleName, nameArg(name), [], []);
      return;
    }
    case 'generate': {
      const module = moduleArg(moduleName);
      const migrationName = nameArg(name);
      const changes = await pendingSchemaChanges(loadConfig().databaseUrl, module.database);
      if (!changes.up.length) {
        logger.log(`No entity changes in ${module.moduleName}`);
        return;
      }
      writeMigration(module.moduleName, migrationName, changes.up, changes.down);
      return;
    }
    default:
      fail(command ? `Unknown command: ${command}` : 'Missing command');
  }
}

main().catch((error: unknown) => {
  logger.error(error instanceof Error ? (error.stack ?? error.message) : String(error));
  process.exit(1);
});
