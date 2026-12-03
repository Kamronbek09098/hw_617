import { MigrationInterface, QueryRunner } from "typeorm";

export class BlackPearlDictionaryContent1796300000000 implements MigrationInterface {
  name = "BlackPearlDictionaryContent1796300000000";

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "rolePermissions" DROP CONSTRAINT "FK_b20f4ad2fcaa0d311f925162675"`,
    );
    await queryRunner.query(
      `ALTER TABLE "rolePermissions" DROP CONSTRAINT "FK_5cb213a16a7b5204c8aff881518"`,
    );
    await queryRunner.query(
      `ALTER TABLE "rolePermissions" DROP CONSTRAINT "PK_a6537fd825da917ef380e6672b6"`,
    );
    await queryRunner.query(
      `ALTER TABLE "rolePermissions" RENAME TO "role_permissions"`,
    );
    await queryRunner.query(
      `ALTER TABLE "role_permissions" RENAME COLUMN "roleId" TO "role_id"`,
    );
    await queryRunner.query(
      `ALTER TABLE "role_permissions" RENAME COLUMN "permissionId" TO "permission_id"`,
    );
    await queryRunner.query(`ALTER TABLE "role_permissions" DROP COLUMN "id"`);
    await queryRunner.query(
      `ALTER TABLE "role_permissions" DROP COLUMN "createdAt"`,
    );
    await queryRunner.query(
      `ALTER TABLE "role_permissions" DROP COLUMN "updatedAt"`,
    );
    await queryRunner.query(
      `ALTER TABLE "role_permissions" ADD CONSTRAINT "PK_role_permissions" PRIMARY KEY ("role_id", "permission_id")`,
    );
    await queryRunner.query(
      `ALTER TABLE "role_permissions" ADD CONSTRAINT "FK_role_permissions_role" FOREIGN KEY ("role_id") REFERENCES "roles"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "role_permissions" ADD CONSTRAINT "FK_role_permissions_permission" FOREIGN KEY ("permission_id") REFERENCES "permissions"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );

    await queryRunner.query(
      `ALTER TABLE "userRoles" DROP CONSTRAINT "FK_fdf65c16d62910b4785a18cdfce"`,
    );
    await queryRunner.query(
      `ALTER TABLE "userRoles" DROP CONSTRAINT "FK_5760f2a1066eb90b4c223c16a10"`,
    );
    await queryRunner.query(
      `ALTER TABLE "userRoles" DROP CONSTRAINT "PK_f51275374b5fb007ccf0fff9806"`,
    );
    await queryRunner.query(`ALTER TABLE "userRoles" RENAME TO "user_roles"`);
    await queryRunner.query(
      `ALTER TABLE "user_roles" RENAME COLUMN "userId" TO "user_id"`,
    );
    await queryRunner.query(
      `ALTER TABLE "user_roles" RENAME COLUMN "roleId" TO "role_id"`,
    );
    await queryRunner.query(`ALTER TABLE "user_roles" DROP COLUMN "id"`);
    await queryRunner.query(`ALTER TABLE "user_roles" DROP COLUMN "createdAt"`);
    await queryRunner.query(`ALTER TABLE "user_roles" DROP COLUMN "updatedAt"`);
    await queryRunner.query(
      `ALTER TABLE "user_roles" ADD CONSTRAINT "PK_user_roles" PRIMARY KEY ("user_id", "role_id")`,
    );
    await queryRunner.query(
      `ALTER TABLE "user_roles" ADD CONSTRAINT "FK_user_roles_user" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "user_roles" ADD CONSTRAINT "FK_user_roles_role" FOREIGN KEY ("role_id") REFERENCES "roles"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );

    await queryRunner.query(
      `ALTER TABLE "userPermissions" DROP CONSTRAINT "FK_f9a54628e2dcdb14a6df1da8d3b"`,
    );
    await queryRunner.query(
      `ALTER TABLE "userPermissions" DROP CONSTRAINT "FK_5fcff32fd1e0d2ad9e179c06ec6"`,
    );
    await queryRunner.query(
      `ALTER TABLE "userPermissions" DROP CONSTRAINT "PK_5cbba686fa42e45a2914c590261"`,
    );
    await queryRunner.query(
      `ALTER TABLE "userPermissions" RENAME TO "user_permissions"`,
    );
    await queryRunner.query(
      `ALTER TABLE "user_permissions" RENAME COLUMN "userId" TO "user_id"`,
    );
    await queryRunner.query(
      `ALTER TABLE "user_permissions" RENAME COLUMN "permissionId" TO "permission_id"`,
    );
    await queryRunner.query(
      `ALTER TABLE "user_permissions" RENAME COLUMN "isAllowed" TO "is_allowed"`,
    );
    await queryRunner.query(`ALTER TABLE "user_permissions" DROP COLUMN "id"`);
    await queryRunner.query(
      `ALTER TABLE "user_permissions" DROP COLUMN "createdAt"`,
    );
    await queryRunner.query(
      `ALTER TABLE "user_permissions" DROP COLUMN "updatedAt"`,
    );
    await queryRunner.query(
      `ALTER TABLE "user_permissions" ADD CONSTRAINT "PK_user_permissions" PRIMARY KEY ("user_id", "permission_id")`,
    );
    await queryRunner.query(
      `ALTER TABLE "user_permissions" ADD CONSTRAINT "FK_user_permissions_user" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "user_permissions" ADD CONSTRAINT "FK_user_permissions_permission" FOREIGN KEY ("permission_id") REFERENCES "permissions"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );

    await queryRunner.query(
      `CREATE TYPE "public"."cefrLevel" AS ENUM('a1', 'a2', 'b1', 'b2', 'c1', 'c2')`,
    );
    await queryRunner.query(
      `CREATE TABLE "dictionaries" ("id" SERIAL NOT NULL, "title" character varying(128) NOT NULL, "description" character varying, "source_language_id" integer NOT NULL, "target_language_id" integer NOT NULL, "word_count" integer NOT NULL DEFAULT 0, "is_active" boolean NOT NULL DEFAULT false, CONSTRAINT "PK_dictionaries" PRIMARY KEY ("id"), CONSTRAINT "FK_dictionaries_source_language" FOREIGN KEY ("source_language_id") REFERENCES "languages"("id"), CONSTRAINT "FK_dictionaries_target_language" FOREIGN KEY ("target_language_id") REFERENCES "languages"("id"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "words" ("id" SERIAL NOT NULL, "dictionary_id" integer NOT NULL, "part_of_speech_id" integer NOT NULL, "value" character varying(128) NOT NULL, "normalized_value" character varying(128) NOT NULL, CONSTRAINT "PK_words" PRIMARY KEY ("id"), CONSTRAINT "FK_words_dictionary" FOREIGN KEY ("dictionary_id") REFERENCES "dictionaries"("id"), CONSTRAINT "FK_words_part_of_speech" FOREIGN KEY ("part_of_speech_id") REFERENCES "parts_of_speech"("id"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "meanings" ("id" SERIAL NOT NULL, "word_id" integer NOT NULL, "short_value" character varying(128), "value" character varying NOT NULL, "normalized_value" character varying, "notes" text, "cefr_level" "public"."cefrLevel", "position" integer NOT NULL DEFAULT 1, CONSTRAINT "PK_meanings" PRIMARY KEY ("id"), CONSTRAINT "FK_meanings_word" FOREIGN KEY ("word_id") REFERENCES "words"("id"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "examples" ("id" SERIAL NOT NULL, "meaning_id" integer NOT NULL, "value" text NOT NULL, "usage" character varying NOT NULL, CONSTRAINT "PK_examples" PRIMARY KEY ("id"), CONSTRAINT "FK_examples_meaning" FOREIGN KEY ("meaning_id") REFERENCES "meanings"("id"))`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE "examples"`);
    await queryRunner.query(`DROP TABLE "meanings"`);
    await queryRunner.query(`DROP TABLE "words"`);
    await queryRunner.query(`DROP TABLE "dictionaries"`);
    await queryRunner.query(`DROP TYPE "public"."cefrLevel"`);

    await queryRunner.query(
      `ALTER TABLE "role_permissions" DROP CONSTRAINT "FK_role_permissions_role"`,
    );
    await queryRunner.query(
      `ALTER TABLE "role_permissions" DROP CONSTRAINT "FK_role_permissions_permission"`,
    );
    await queryRunner.query(
      `ALTER TABLE "role_permissions" DROP CONSTRAINT "PK_role_permissions"`,
    );
    await queryRunner.query(
      `ALTER TABLE "role_permissions" ADD COLUMN "id" SERIAL NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "role_permissions" ADD COLUMN "createdAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()`,
    );
    await queryRunner.query(
      `ALTER TABLE "role_permissions" ADD COLUMN "updatedAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()`,
    );
    await queryRunner.query(
      `ALTER TABLE "role_permissions" RENAME COLUMN "role_id" TO "roleId"`,
    );
    await queryRunner.query(
      `ALTER TABLE "role_permissions" RENAME COLUMN "permission_id" TO "permissionId"`,
    );
    await queryRunner.query(
      `ALTER TABLE "role_permissions" RENAME TO "rolePermissions"`,
    );
    await queryRunner.query(
      `ALTER TABLE "rolePermissions" ADD CONSTRAINT "PK_a6537fd825da917ef380e6672b6" PRIMARY KEY ("id")`,
    );
    await queryRunner.query(
      `ALTER TABLE "rolePermissions" ADD CONSTRAINT "FK_b20f4ad2fcaa0d311f925162675" FOREIGN KEY ("roleId") REFERENCES "roles"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "rolePermissions" ADD CONSTRAINT "FK_5cb213a16a7b5204c8aff881518" FOREIGN KEY ("permissionId") REFERENCES "permissions"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );

    await queryRunner.query(
      `ALTER TABLE "user_roles" DROP CONSTRAINT "FK_user_roles_user"`,
    );
    await queryRunner.query(
      `ALTER TABLE "user_roles" DROP CONSTRAINT "FK_user_roles_role"`,
    );
    await queryRunner.query(
      `ALTER TABLE "user_roles" DROP CONSTRAINT "PK_user_roles"`,
    );
    await queryRunner.query(
      `ALTER TABLE "user_roles" ADD COLUMN "id" SERIAL NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "user_roles" ADD COLUMN "createdAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()`,
    );
    await queryRunner.query(
      `ALTER TABLE "user_roles" ADD COLUMN "updatedAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()`,
    );
    await queryRunner.query(
      `ALTER TABLE "user_roles" RENAME COLUMN "user_id" TO "userId"`,
    );
    await queryRunner.query(
      `ALTER TABLE "user_roles" RENAME COLUMN "role_id" TO "roleId"`,
    );
    await queryRunner.query(`ALTER TABLE "user_roles" RENAME TO "userRoles"`);
    await queryRunner.query(
      `ALTER TABLE "userRoles" ADD CONSTRAINT "PK_f51275374b5fb007ccf0fff9806" PRIMARY KEY ("id")`,
    );
    await queryRunner.query(
      `ALTER TABLE "userRoles" ADD CONSTRAINT "FK_fdf65c16d62910b4785a18cdfce" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "userRoles" ADD CONSTRAINT "FK_5760f2a1066eb90b4c223c16a10" FOREIGN KEY ("roleId") REFERENCES "roles"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );

    await queryRunner.query(
      `ALTER TABLE "user_permissions" DROP CONSTRAINT "FK_user_permissions_user"`,
    );
    await queryRunner.query(
      `ALTER TABLE "user_permissions" DROP CONSTRAINT "FK_user_permissions_permission"`,
    );
    await queryRunner.query(
      `ALTER TABLE "user_permissions" DROP CONSTRAINT "PK_user_permissions"`,
    );
    await queryRunner.query(
      `ALTER TABLE "user_permissions" ADD COLUMN "id" SERIAL NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "user_permissions" ADD COLUMN "createdAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()`,
    );
    await queryRunner.query(
      `ALTER TABLE "user_permissions" ADD COLUMN "updatedAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()`,
    );
    await queryRunner.query(
      `ALTER TABLE "user_permissions" RENAME COLUMN "user_id" TO "userId"`,
    );
    await queryRunner.query(
      `ALTER TABLE "user_permissions" RENAME COLUMN "permission_id" TO "permissionId"`,
    );
    await queryRunner.query(
      `ALTER TABLE "user_permissions" RENAME COLUMN "is_allowed" TO "isAllowed"`,
    );
    await queryRunner.query(
      `ALTER TABLE "user_permissions" RENAME TO "userPermissions"`,
    );
    await queryRunner.query(
      `ALTER TABLE "userPermissions" ADD CONSTRAINT "PK_5cbba686fa42e45a2914c590261" PRIMARY KEY ("id")`,
    );
    await queryRunner.query(
      `ALTER TABLE "userPermissions" ADD CONSTRAINT "FK_f9a54628e2dcdb14a6df1da8d3b" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "userPermissions" ADD CONSTRAINT "FK_5fcff32fd1e0d2ad9e179c06ec6" FOREIGN KEY ("permissionId") REFERENCES "permissions"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
  }
}
