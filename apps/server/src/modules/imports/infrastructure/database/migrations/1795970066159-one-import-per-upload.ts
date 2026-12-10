import type { MigrationInterface, QueryRunner } from 'typeorm';

export class OneImportPerUpload1795970066159 implements MigrationInterface {
  name = 'OneImportPerUpload1795970066159';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE UNIQUE INDEX "IDX_47cb3f9b67bf166ae9f051ee9c" ON "imports"."imports"  ("upload_id") WHERE "upload_id" IS NOT NULL`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP INDEX "imports"."IDX_47cb3f9b67bf166ae9f051ee9c"`);
  }
}
