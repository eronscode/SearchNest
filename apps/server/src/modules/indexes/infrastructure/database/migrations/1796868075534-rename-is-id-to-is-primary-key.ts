import type { MigrationInterface, QueryRunner } from 'typeorm';

export class RenameIsIdToIsPrimaryKey1796868075534 implements MigrationInterface {
  name = 'RenameIsIdToIsPrimaryKey1796868075534';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP INDEX "indexes"."IDX_3634af13f651f4515cbcdc0f08"`);
    await queryRunner.query(
      `ALTER TABLE "indexes"."fields" RENAME COLUMN "is_id" TO "is_primary_key"`,
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "IDX_80fedd7123ee70a7608bcee899" ON "indexes"."fields"  ("index_id") WHERE "is_primary_key"`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP INDEX "indexes"."IDX_80fedd7123ee70a7608bcee899"`);
    await queryRunner.query(
      `ALTER TABLE "indexes"."fields" RENAME COLUMN "is_primary_key" TO "is_id"`,
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "IDX_3634af13f651f4515cbcdc0f08" ON "indexes"."fields" USING btree ("index_id") WHERE is_id`,
    );
  }
}
