import type { MigrationInterface, QueryRunner } from 'typeorm';

export class FieldChanges1796932086736 implements MigrationInterface {
  name = 'FieldChanges1796932086736';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "imports"."imports" ADD "field_changes" jsonb NOT NULL DEFAULT '[]'`,
    );
    await queryRunner.query(
      `ALTER TABLE "imports"."imports" ADD "cleared_values" jsonb NOT NULL DEFAULT '{}'`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "imports"."imports" DROP COLUMN "cleared_values"`);
    await queryRunner.query(`ALTER TABLE "imports"."imports" DROP COLUMN "field_changes"`);
  }
}
