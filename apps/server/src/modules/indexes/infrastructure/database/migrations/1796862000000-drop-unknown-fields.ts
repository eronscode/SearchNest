import type { MigrationInterface, QueryRunner } from 'typeorm';

export class DropUnknownFields1796862000000 implements MigrationInterface {
  name = 'DropUnknownFields1796862000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE "indexes"."unknown_fields"`);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE "indexes"."unknown_fields" ("id" uuid NOT NULL, "index_id" uuid NOT NULL, "name" text NOT NULL, "record_count" integer NOT NULL DEFAULT '0', "examples" jsonb NOT NULL DEFAULT '[]', "first_import_id" uuid, "status" text NOT NULL DEFAULT 'open', "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "PK_46796de4a0a7714bc225fb1110a" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "IDX_1aa3ca6d0b9535d33d3c833d66" ON "indexes"."unknown_fields" ("index_id", "name") `,
    );
    await queryRunner.query(
      `ALTER TABLE "indexes"."unknown_fields" ADD CONSTRAINT "FK_9fe1e58ba956cb97325b8fed214" FOREIGN KEY ("index_id") REFERENCES "indexes"."indexes"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
  }
}
