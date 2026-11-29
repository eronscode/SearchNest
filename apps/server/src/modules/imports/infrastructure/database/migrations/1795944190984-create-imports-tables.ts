import type { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateImportsTables1795944190984 implements MigrationInterface {
  name = 'CreateImportsTables1795944190984';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE "imports"."imports" ("id" uuid NOT NULL, "workspace_id" uuid NOT NULL, "index_id" uuid NOT NULL, "source" text NOT NULL, "status" text NOT NULL, "upload_id" uuid, "api_key_id" uuid, "created_by_member_id" uuid, "received_count" integer NOT NULL DEFAULT '0', "created_count" integer NOT NULL DEFAULT '0', "updated_count" integer NOT NULL DEFAULT '0', "rejected_count" integer NOT NULL DEFAULT '0', "bytes_read" bigint NOT NULL DEFAULT '0', "conversions" jsonb NOT NULL DEFAULT '{}', "rejections" jsonb NOT NULL DEFAULT '[]', "failure_reason" text, "rejected_file_key" text, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL, "started_at" TIMESTAMP WITH TIME ZONE, "finished_at" TIMESTAMP WITH TIME ZONE, CONSTRAINT "PK_ea10c62f5eb1d75e83d8b5225db" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_6eb798a5e7d144570758e980ba" ON "imports"."imports"  ("workspace_id", "created_at") `,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_0b1e99b3cafb8e72982006710f" ON "imports"."imports"  ("index_id", "created_at") `,
    );
    await queryRunner.query(
      `CREATE TABLE "imports"."uploads" ("id" uuid NOT NULL, "workspace_id" uuid NOT NULL, "index_id" uuid NOT NULL, "storage_key" text NOT NULL, "file_name" text NOT NULL, "format" text NOT NULL, "size_bytes" bigint NOT NULL, "expires_at" TIMESTAMP WITH TIME ZONE NOT NULL, "used_at" TIMESTAMP WITH TIME ZONE, "created_by_member_id" uuid, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "UQ_e23e438207d683b89f40f9d55da" UNIQUE ("storage_key"), CONSTRAINT "PK_d1781d1eedd7459314f60f39bd3" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_437387f45878f13727da57a333" ON "imports"."uploads"  ("index_id") `,
    );
    await queryRunner.query(
      `CREATE TABLE "imports"."rejected_records" ("id" uuid NOT NULL, "import_id" uuid NOT NULL, "row_number" integer, "record_id" text, "field" text, "value" text, "reason" text NOT NULL, "record" jsonb NOT NULL, CONSTRAINT "PK_1796b4af1ced410dced6dc8c94c" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_793cae6f44103915c4ad7b70e7" ON "imports"."rejected_records"  ("import_id", "row_number") `,
    );
    await queryRunner.query(
      `CREATE TABLE "imports"."outbox" ("id" bigint GENERATED ALWAYS AS IDENTITY NOT NULL, "message_group_id" text NOT NULL, "deduplication_id" text NOT NULL, "body" jsonb NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "next_attempt_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "attempts" integer NOT NULL DEFAULT '0', "last_error" text, "sent_at" TIMESTAMP WITH TIME ZONE, CONSTRAINT "PK_340ab539f309f03bdaa14aa7649" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_93cb07666a316314240a8ba03b" ON "imports"."outbox"  ("id") WHERE "sent_at" IS NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "imports"."rejected_records" ADD CONSTRAINT "FK_2e797516576b37d01a1734a8144" FOREIGN KEY ("import_id") REFERENCES "imports"."imports"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "imports"."rejected_records" DROP CONSTRAINT "FK_2e797516576b37d01a1734a8144"`,
    );
    await queryRunner.query(`DROP INDEX "imports"."IDX_93cb07666a316314240a8ba03b"`);
    await queryRunner.query(`DROP TABLE "imports"."outbox"`);
    await queryRunner.query(`DROP INDEX "imports"."IDX_793cae6f44103915c4ad7b70e7"`);
    await queryRunner.query(`DROP TABLE "imports"."rejected_records"`);
    await queryRunner.query(`DROP INDEX "imports"."IDX_437387f45878f13727da57a333"`);
    await queryRunner.query(`DROP TABLE "imports"."uploads"`);
    await queryRunner.query(`DROP INDEX "imports"."IDX_0b1e99b3cafb8e72982006710f"`);
    await queryRunner.query(`DROP INDEX "imports"."IDX_6eb798a5e7d144570758e980ba"`);
    await queryRunner.query(`DROP TABLE "imports"."imports"`);
  }
}
