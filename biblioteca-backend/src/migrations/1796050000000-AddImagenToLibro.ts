import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddImagenToLibro1796050000000 implements MigrationInterface {
  name = 'AddImagenToLibro1796050000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "libros" ADD COLUMN IF NOT EXISTS "imagen" character varying(250)`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "libros" DROP COLUMN IF EXISTS "imagen"`,
    );
  }
}
