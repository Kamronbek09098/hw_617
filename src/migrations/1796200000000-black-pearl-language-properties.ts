import { MigrationInterface, QueryRunner } from "typeorm";

export class BlackPearlLanguageProperties1796200000000 implements MigrationInterface {
  name = "BlackPearlLanguageProperties1796200000000";

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "languages" RENAME COLUMN "code" TO "short_code"`,
    );
    await queryRunner.query(
      `ALTER TABLE "languages" ALTER COLUMN "short_code" TYPE character varying(8)`,
    );
    await queryRunner.query(
      `ALTER TABLE "languages" ADD "native_title" character varying(64)`,
    );
    await queryRunner.query(`UPDATE "languages" SET "native_title" = "title"`);
    await queryRunner.query(
      `ALTER TABLE "languages" ALTER COLUMN "native_title" SET NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "languages" ADD CONSTRAINT "UQ_languages_native_title" UNIQUE ("native_title")`,
    );
    await queryRunner.query(
      `ALTER TABLE "languages" ADD "is_rtl" boolean NOT NULL DEFAULT false`,
    );
    await queryRunner.query(`ALTER TABLE "languages" DROP COLUMN "createdAt"`);
    await queryRunner.query(`ALTER TABLE "languages" DROP COLUMN "updatedAt"`);

    await queryRunner.query(
      `CREATE TABLE "parts_of_speech" ("id" SERIAL NOT NULL, "language_id" integer NOT NULL, "title" character varying(64) NOT NULL, "short_title" character varying(16), "description" text, "position" integer NOT NULL DEFAULT 1, CONSTRAINT "PK_parts_of_speech" PRIMARY KEY ("id"), CONSTRAINT "UQ_parts_of_speech_language_title" UNIQUE ("language_id", "title"), CONSTRAINT "FK_parts_of_speech_language" FOREIGN KEY ("language_id") REFERENCES "languages"("id"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "property_categories" ("id" SERIAL NOT NULL, "language_id" integer NOT NULL, "title" character varying(64) NOT NULL, "description" text, "is_mutually_exclusive" boolean NOT NULL DEFAULT false, "position" integer NOT NULL DEFAULT 1, CONSTRAINT "PK_property_categories" PRIMARY KEY ("id"), CONSTRAINT "UQ_property_categories_language_title" UNIQUE ("language_id", "title"), CONSTRAINT "FK_property_categories_language" FOREIGN KEY ("language_id") REFERENCES "languages"("id"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "properties" ("id" SERIAL NOT NULL, "categoryId" integer NOT NULL, "value" character varying(64) NOT NULL, "description" text, "position" integer NOT NULL DEFAULT 1, CONSTRAINT "PK_properties" PRIMARY KEY ("id"), CONSTRAINT "FK_properties_category" FOREIGN KEY ("categoryId") REFERENCES "property_categories"("id"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "pos_property_categories" ("part_of_speech_id" integer NOT NULL, "property_category_id" integer NOT NULL, CONSTRAINT "PK_pos_property_categories" PRIMARY KEY ("part_of_speech_id", "property_category_id"), CONSTRAINT "FK_pos_property_categories_part_of_speech" FOREIGN KEY ("part_of_speech_id") REFERENCES "parts_of_speech"("id"), CONSTRAINT "FK_pos_property_categories_property_category" FOREIGN KEY ("property_category_id") REFERENCES "property_categories"("id"))`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE "pos_property_categories"`);
    await queryRunner.query(`DROP TABLE "properties"`);
    await queryRunner.query(`DROP TABLE "property_categories"`);
    await queryRunner.query(`DROP TABLE "parts_of_speech"`);

    await queryRunner.query(
      `ALTER TABLE "languages" ADD "createdAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()`,
    );
    await queryRunner.query(
      `ALTER TABLE "languages" ADD "updatedAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()`,
    );
    await queryRunner.query(`ALTER TABLE "languages" DROP COLUMN "is_rtl"`);
    await queryRunner.query(
      `ALTER TABLE "languages" DROP CONSTRAINT "UQ_languages_native_title"`,
    );
    await queryRunner.query(
      `ALTER TABLE "languages" DROP COLUMN "native_title"`,
    );
    await queryRunner.query(
      `ALTER TABLE "languages" RENAME COLUMN "short_code" TO "code"`,
    );
    await queryRunner.query(
      `ALTER TABLE "languages" ALTER COLUMN "code" TYPE character varying(6)`,
    );
  }
}
