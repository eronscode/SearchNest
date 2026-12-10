import type { MigrationInterface, QueryRunner } from 'typeorm';

export class IndexJobs1795971990529 implements MigrationInterface {
  name = 'IndexJobs1795971990529';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "imports"."imports" ADD "kind" text NOT NULL DEFAULT 'import'`,
    );
    await queryRunner.query(
      `ALTER TABLE "imports"."imports" ADD "replace" boolean NOT NULL DEFAULT false`,
    );
    await queryRunner.query(`ALTER TABLE "imports"."imports" ADD "previous_record_count" integer`);
    await queryRunner.query(`ALTER TABLE "imports"."imports" ALTER COLUMN "source" DROP NOT NULL`);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "imports"."imports" ALTER COLUMN "source" SET NOT NULL`);
    await queryRunner.query(`ALTER TABLE "imports"."imports" DROP COLUMN "previous_record_count"`);
    await queryRunner.query(`ALTER TABLE "imports"."imports" DROP COLUMN "replace"`);
    await queryRunner.query(`ALTER TABLE "imports"."imports" DROP COLUMN "kind"`);
  }
}
