import { MigrationInterface, QueryRunner } from "typeorm";

export class ActualizarEntidadesClase171795972979538 implements MigrationInterface {
    name = 'ActualizarEntidadesClase171795972979538'

    public async up(queryRunner: QueryRunner): Promise<void> {
        // Usuarios: agregar name, ajustar longitud de columnas
        await queryRunner.query(`ALTER TABLE "usuarios" ADD COLUMN IF NOT EXISTS "name" character varying(50)`);
        await queryRunner.query(`UPDATE "usuarios" SET "name" = "nombre" WHERE "name" IS NULL`);
        await queryRunner.query(`ALTER TABLE "usuarios" ALTER COLUMN "nombre" DROP NOT NULL`);
        await queryRunner.query(`ALTER TABLE "usuarios" ALTER COLUMN "nombre" TYPE character varying(50)`);
        await queryRunner.query(`ALTER TABLE "usuarios" ALTER COLUMN "email" TYPE character varying(255)`);
        await queryRunner.query(`ALTER TABLE "usuarios" ALTER COLUMN "password" TYPE character varying(200)`);

        // Productos: agregar image y descripcion, ajustar tipos
        await queryRunner.query(`ALTER TABLE "productos" ADD COLUMN IF NOT EXISTS "image" character varying(250)`);
        await queryRunner.query(`ALTER TABLE "productos" ADD COLUMN IF NOT EXISTS "descripcion" text`);
        await queryRunner.query(`ALTER TABLE "productos" ALTER COLUMN "nombre" TYPE character varying(250)`);
        await queryRunner.query(`ALTER TABLE "productos" ALTER COLUMN "estado" DROP DEFAULT`);
        await queryRunner.query(`ALTER TABLE "productos" ALTER COLUMN "estado" TYPE boolean USING (CASE WHEN estado::text = 'COMPLETO' OR estado::text = 'true' THEN true ELSE false END)`);
        await queryRunner.query(`ALTER TABLE "productos" ALTER COLUMN "estado" SET DEFAULT true`);

        // Categorias: ajustar longitud y tipo
        await queryRunner.query(`ALTER TABLE "categorias" ALTER COLUMN "nombre" TYPE character varying(50)`);
        await queryRunner.query(`ALTER TABLE "categorias" ALTER COLUMN "detalle" TYPE text`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "categorias" ALTER COLUMN "detalle" TYPE character varying`);
        await queryRunner.query(`ALTER TABLE "categorias" ALTER COLUMN "nombre" TYPE character varying`);

        await queryRunner.query(`ALTER TABLE "productos" ALTER COLUMN "estado" DROP DEFAULT`);
        await queryRunner.query(`ALTER TABLE "productos" ALTER COLUMN "estado" TYPE character varying(50) USING (CASE WHEN estado = true THEN 'COMPLETO' ELSE 'INACTIVO' END)`);
        await queryRunner.query(`ALTER TABLE "productos" ALTER COLUMN "estado" SET DEFAULT 'COMPLETO'`);
        await queryRunner.query(`ALTER TABLE "productos" DROP COLUMN IF EXISTS "descripcion"`);
        await queryRunner.query(`ALTER TABLE "productos" DROP COLUMN IF EXISTS "image"`);

        await queryRunner.query(`ALTER TABLE "usuarios" DROP COLUMN IF EXISTS "name"`);
    }
}
