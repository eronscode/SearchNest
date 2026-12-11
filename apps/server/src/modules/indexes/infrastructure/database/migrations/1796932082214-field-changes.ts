import type { MigrationInterface, QueryRunner } from 'typeorm';

export class FieldChanges1796932082214 implements MigrationInterface {
  name = 'FieldChanges1796932082214';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP INDEX "indexes"."IDX_97a85ba23fe93946f5b194be69"`);
    await queryRunner.query(
      `ALTER TABLE "indexes"."indexes" ADD "fields_version" integer NOT NULL DEFAULT '1'`,
    );
    await queryRunner.query(
      `ALTER TABLE "indexes"."fields" ADD "deleted_at" TIMESTAMP WITH TIME ZONE`,
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "IDX_33a777273d4372adeb89659363" ON "indexes"."fields"  ("index_id", "name") WHERE "deleted_at" IS NULL`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DELETE FROM "indexes"."fields" WHERE "deleted_at" IS NOT NULL`);
    await queryRunner.query(`DROP INDEX "indexes"."IDX_33a777273d4372adeb89659363"`);
    await queryRunner.query(`ALTER TABLE "indexes"."fields" DROP COLUMN "deleted_at"`);
    await queryRunner.query(`ALTER TABLE "indexes"."indexes" DROP COLUMN "fields_version"`);
    await queryRunner.query(
      `CREATE UNIQUE INDEX "IDX_97a85ba23fe93946f5b194be69" ON "indexes"."fields" USING btree ("index_id", "name") `,
    );
  }
}
