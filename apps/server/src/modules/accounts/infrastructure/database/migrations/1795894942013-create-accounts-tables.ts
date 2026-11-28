import type { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateAccountsTables1795894942013 implements MigrationInterface {
  name = 'CreateAccountsTables1795894942013';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE "accounts"."members" ("id" uuid NOT NULL, "email" text NOT NULL, "password_hash" text NOT NULL, "first_name" text, "last_name" text, "email_verified_at" TIMESTAMP WITH TIME ZONE, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "UQ_2714af51e3f7dd42cf66eeb08d6" UNIQUE ("email"), CONSTRAINT "PK_28b53062261b996d9c99fa12404" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "accounts"."workspaces" ("id" uuid NOT NULL, "name" text NOT NULL, "created_by_member_id" uuid, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "PK_098656ae401f3e1a4586f47fd8e" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_885ff8f9111087faffe17afb4f" ON "accounts"."workspaces"  ("created_by_member_id") `,
    );
    await queryRunner.query(
      `CREATE TABLE "accounts"."roles" ("id" uuid NOT NULL, "workspace_id" uuid, "key" text NOT NULL, "name" text NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "PK_c1433d71a4838793a49dcad46ab" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "IDX_922b550e5e5a2642d44cdc972f" ON "accounts"."roles"  ("workspace_id", "key") `,
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "IDX_ad17209f12e9838c8f577e1434" ON "accounts"."roles"  ("key") WHERE "workspace_id" IS NULL`,
    );
    await queryRunner.query(
      `CREATE TABLE "accounts"."role_permissions" ("role_id" uuid NOT NULL, "permission" text NOT NULL, CONSTRAINT "PK_0167acb6e0ccfcf0c6c140cec4a" PRIMARY KEY ("role_id", "permission"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "accounts"."workspace_members" ("workspace_id" uuid NOT NULL, "member_id" uuid NOT NULL, "role_id" uuid NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "PK_420bff7651efc7928326147a839" PRIMARY KEY ("workspace_id", "member_id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_13ff6bbd60c886624acb765abc" ON "accounts"."workspace_members"  ("member_id") `,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_cd3916b233236ce65c819f8c3f" ON "accounts"."workspace_members"  ("role_id") `,
    );
    await queryRunner.query(
      `CREATE TABLE "accounts"."member_tokens" ("id" uuid NOT NULL, "member_id" uuid NOT NULL, "purpose" text NOT NULL, "token_hash" text NOT NULL, "expires_at" TIMESTAMP WITH TIME ZONE NOT NULL, "used_at" TIMESTAMP WITH TIME ZONE, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "UQ_8fbe5ddd08ebdff532207b48bf9" UNIQUE ("token_hash"), CONSTRAINT "PK_32cd9000ff20e0ad6168ca09ea2" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_d3788eeacdf625ceffc0e02d1f" ON "accounts"."member_tokens"  ("member_id") `,
    );
    await queryRunner.query(
      `CREATE TABLE "accounts"."sessions" ("id" uuid NOT NULL, "member_id" uuid NOT NULL, "token_hash" text NOT NULL, "expires_at" TIMESTAMP WITH TIME ZONE NOT NULL, "revoked_at" TIMESTAMP WITH TIME ZONE, "last_used_at" TIMESTAMP WITH TIME ZONE NOT NULL, "user_agent" text, "ip" text, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "PK_3238ef96f18b355b671619111bc" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_32520aa49cd5a4acd571e81f75" ON "accounts"."sessions"  ("member_id") `,
    );
    await queryRunner.query(
      `ALTER TABLE "accounts"."workspaces" ADD CONSTRAINT "FK_885ff8f9111087faffe17afb4f2" FOREIGN KEY ("created_by_member_id") REFERENCES "accounts"."members"("id") ON DELETE SET NULL ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "accounts"."roles" ADD CONSTRAINT "FK_5291e7ee78e540217bd44bd3688" FOREIGN KEY ("workspace_id") REFERENCES "accounts"."workspaces"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "accounts"."role_permissions" ADD CONSTRAINT "FK_178199805b901ccd220ab7740ec" FOREIGN KEY ("role_id") REFERENCES "accounts"."roles"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "accounts"."workspace_members" ADD CONSTRAINT "FK_4a7c584ddfe855379598b5e20fd" FOREIGN KEY ("workspace_id") REFERENCES "accounts"."workspaces"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "accounts"."workspace_members" ADD CONSTRAINT "FK_13ff6bbd60c886624acb765abcd" FOREIGN KEY ("member_id") REFERENCES "accounts"."members"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "accounts"."workspace_members" ADD CONSTRAINT "FK_cd3916b233236ce65c819f8c3f0" FOREIGN KEY ("role_id") REFERENCES "accounts"."roles"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "accounts"."member_tokens" ADD CONSTRAINT "FK_d3788eeacdf625ceffc0e02d1fc" FOREIGN KEY ("member_id") REFERENCES "accounts"."members"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "accounts"."sessions" ADD CONSTRAINT "FK_32520aa49cd5a4acd571e81f752" FOREIGN KEY ("member_id") REFERENCES "accounts"."members"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "accounts"."sessions" DROP CONSTRAINT "FK_32520aa49cd5a4acd571e81f752"`,
    );
    await queryRunner.query(
      `ALTER TABLE "accounts"."member_tokens" DROP CONSTRAINT "FK_d3788eeacdf625ceffc0e02d1fc"`,
    );
    await queryRunner.query(
      `ALTER TABLE "accounts"."workspace_members" DROP CONSTRAINT "FK_cd3916b233236ce65c819f8c3f0"`,
    );
    await queryRunner.query(
      `ALTER TABLE "accounts"."workspace_members" DROP CONSTRAINT "FK_13ff6bbd60c886624acb765abcd"`,
    );
    await queryRunner.query(
      `ALTER TABLE "accounts"."workspace_members" DROP CONSTRAINT "FK_4a7c584ddfe855379598b5e20fd"`,
    );
    await queryRunner.query(
      `ALTER TABLE "accounts"."role_permissions" DROP CONSTRAINT "FK_178199805b901ccd220ab7740ec"`,
    );
    await queryRunner.query(
      `ALTER TABLE "accounts"."roles" DROP CONSTRAINT "FK_5291e7ee78e540217bd44bd3688"`,
    );
    await queryRunner.query(
      `ALTER TABLE "accounts"."workspaces" DROP CONSTRAINT "FK_885ff8f9111087faffe17afb4f2"`,
    );
    await queryRunner.query(`DROP INDEX "accounts"."IDX_32520aa49cd5a4acd571e81f75"`);
    await queryRunner.query(`DROP TABLE "accounts"."sessions"`);
    await queryRunner.query(`DROP INDEX "accounts"."IDX_d3788eeacdf625ceffc0e02d1f"`);
    await queryRunner.query(`DROP TABLE "accounts"."member_tokens"`);
    await queryRunner.query(`DROP INDEX "accounts"."IDX_cd3916b233236ce65c819f8c3f"`);
    await queryRunner.query(`DROP INDEX "accounts"."IDX_13ff6bbd60c886624acb765abc"`);
    await queryRunner.query(`DROP TABLE "accounts"."workspace_members"`);
    await queryRunner.query(`DROP TABLE "accounts"."role_permissions"`);
    await queryRunner.query(`DROP INDEX "accounts"."IDX_ad17209f12e9838c8f577e1434"`);
    await queryRunner.query(`DROP INDEX "accounts"."IDX_922b550e5e5a2642d44cdc972f"`);
    await queryRunner.query(`DROP TABLE "accounts"."roles"`);
    await queryRunner.query(`DROP INDEX "accounts"."IDX_885ff8f9111087faffe17afb4f"`);
    await queryRunner.query(`DROP TABLE "accounts"."workspaces"`);
    await queryRunner.query(`DROP TABLE "accounts"."members"`);
  }
}
