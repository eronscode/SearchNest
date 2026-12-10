import type { MigrationInterface, QueryRunner } from 'typeorm';

export class HideDeletedIndexes1795971766807 implements MigrationInterface {
  name = 'HideDeletedIndexes1795971766807';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "indexes"."indexes" ADD "deleted_at" TIMESTAMP WITH TIME ZONE`,
    );
    await queryRunner.query(`DROP INDEX "indexes"."UQ_indexes_workspace_name"`);
    await queryRunner.query(
      `CREATE UNIQUE INDEX "UQ_indexes_workspace_name" ON "indexes"."indexes" ("workspace_id", lower("name")) WHERE "deleted_at" IS NULL`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP INDEX "indexes"."UQ_indexes_workspace_name"`);
    await queryRunner.query(
      `CREATE UNIQUE INDEX "UQ_indexes_workspace_name" ON "indexes"."indexes" ("workspace_id", lower("name"))`,
    );
    await queryRunner.query(`ALTER TABLE "indexes"."indexes" DROP COLUMN "deleted_at"`);
  }
}
