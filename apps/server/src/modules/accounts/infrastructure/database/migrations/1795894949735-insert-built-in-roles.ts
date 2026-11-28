import type { MigrationInterface, QueryRunner } from 'typeorm';

export class InsertBuiltInRoles1795894949735 implements MigrationInterface {
  name = 'InsertBuiltInRoles1795894949735';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      INSERT INTO "accounts"."roles" ("id", "workspace_id", "key", "name")
      SELECT gen_random_uuid(), NULL, key, name
      FROM (VALUES
        ('owner', 'Owner'),
        ('admin', 'Admin'),
        ('editor', 'Editor'),
        ('viewer', 'Viewer')
      ) AS built_in(key, name)
    `);
    await queryRunner.query(`
      INSERT INTO "accounts"."role_permissions" ("role_id", "permission")
      SELECT role.id, grant_.permission
      FROM (VALUES
        ('owner', 'workspace:update'),
        ('owner', 'workspace:delete'),
        ('owner', 'members:read'),
        ('owner', 'members:invite'),
        ('owner', 'members:manage'),
        ('owner', 'api-keys:read'),
        ('owner', 'api-keys:manage'),
        ('owner', 'indexes:read'),
        ('owner', 'indexes:manage'),
        ('owner', 'imports:read'),
        ('owner', 'imports:create'),
        ('owner', 'search-pages:read'),
        ('owner', 'search-pages:manage'),
        ('owner', 'insights:read'),
        ('admin', 'workspace:update'),
        ('admin', 'members:read'),
        ('admin', 'members:invite'),
        ('admin', 'members:manage'),
        ('admin', 'api-keys:read'),
        ('admin', 'api-keys:manage'),
        ('admin', 'indexes:read'),
        ('admin', 'indexes:manage'),
        ('admin', 'imports:read'),
        ('admin', 'imports:create'),
        ('admin', 'search-pages:read'),
        ('admin', 'search-pages:manage'),
        ('admin', 'insights:read'),
        ('editor', 'members:read'),
        ('editor', 'indexes:read'),
        ('editor', 'imports:read'),
        ('editor', 'search-pages:read'),
        ('editor', 'insights:read'),
        ('editor', 'api-keys:read'),
        ('editor', 'indexes:manage'),
        ('editor', 'imports:create'),
        ('editor', 'search-pages:manage'),
        ('viewer', 'members:read'),
        ('viewer', 'indexes:read'),
        ('viewer', 'imports:read'),
        ('viewer', 'search-pages:read'),
        ('viewer', 'insights:read')
      ) AS grant_(role_key, permission)
      JOIN "accounts"."roles" role ON role.key = grant_.role_key AND role.workspace_id IS NULL
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DELETE FROM "accounts"."roles" WHERE "workspace_id" IS NULL`);
  }
}
