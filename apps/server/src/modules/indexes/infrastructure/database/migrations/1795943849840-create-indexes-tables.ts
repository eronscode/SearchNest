import type { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateIndexesTables1795943849840 implements MigrationInterface {
  name = 'CreateIndexesTables1795943849840';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE "indexes"."indexes" ("id" uuid NOT NULL, "workspace_id" uuid NOT NULL, "name" text NOT NULL, "status" text NOT NULL, "search_index_name" text NOT NULL, "created_by_member_id" uuid, "records_updated_at" TIMESTAMP WITH TIME ZONE, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "UQ_594e2cd53680c2094867aadfcf8" UNIQUE ("search_index_name"), CONSTRAINT "PK_7e93383d5b47be8194571a3472a" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_8dcf1419654b0bee0e8856b451" ON "indexes"."indexes"  ("workspace_id") `,
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "UQ_indexes_workspace_name" ON "indexes"."indexes" ("workspace_id", lower("name"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "indexes"."fields" ("id" uuid NOT NULL, "index_id" uuid NOT NULL, "name" text NOT NULL, "type" text NOT NULL, "is_id" boolean NOT NULL DEFAULT false, "position" integer NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "PK_ee7a215c6cd77a59e2cb3b59d41" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "IDX_3634af13f651f4515cbcdc0f08" ON "indexes"."fields"  ("index_id") WHERE "is_id"`,
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "IDX_97a85ba23fe93946f5b194be69" ON "indexes"."fields"  ("index_id", "name") `,
    );
    await queryRunner.query(
      `CREATE TABLE "indexes"."unknown_fields" ("id" uuid NOT NULL, "index_id" uuid NOT NULL, "name" text NOT NULL, "record_count" integer NOT NULL DEFAULT '0', "examples" jsonb NOT NULL DEFAULT '[]', "first_import_id" uuid, "status" text NOT NULL DEFAULT 'open', "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "PK_46796de4a0a7714bc225fb1110a" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "IDX_1aa3ca6d0b9535d33d3c833d66" ON "indexes"."unknown_fields"  ("index_id", "name") `,
    );
    await queryRunner.query(
      `ALTER TABLE "indexes"."fields" ADD CONSTRAINT "FK_da56c1b2b92ae84339ad1a9be6c" FOREIGN KEY ("index_id") REFERENCES "indexes"."indexes"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "indexes"."unknown_fields" ADD CONSTRAINT "FK_9fe1e58ba956cb97325b8fed214" FOREIGN KEY ("index_id") REFERENCES "indexes"."indexes"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "indexes"."unknown_fields" DROP CONSTRAINT "FK_9fe1e58ba956cb97325b8fed214"`,
    );
    await queryRunner.query(
      `ALTER TABLE "indexes"."fields" DROP CONSTRAINT "FK_da56c1b2b92ae84339ad1a9be6c"`,
    );
    await queryRunner.query(`DROP INDEX "indexes"."IDX_1aa3ca6d0b9535d33d3c833d66"`);
    await queryRunner.query(`DROP TABLE "indexes"."unknown_fields"`);
    await queryRunner.query(`DROP INDEX "indexes"."IDX_97a85ba23fe93946f5b194be69"`);
    await queryRunner.query(`DROP INDEX "indexes"."IDX_3634af13f651f4515cbcdc0f08"`);
    await queryRunner.query(`DROP TABLE "indexes"."fields"`);
    await queryRunner.query(`DROP INDEX "indexes"."UQ_indexes_workspace_name"`);
    await queryRunner.query(`DROP INDEX "indexes"."IDX_8dcf1419654b0bee0e8856b451"`);
    await queryRunner.query(`DROP TABLE "indexes"."indexes"`);
  }
}
