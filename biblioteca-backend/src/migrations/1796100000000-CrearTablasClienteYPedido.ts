import { MigrationInterface, QueryRunner } from 'typeorm';

export class CrearTablasClienteYPedido1796100000000 implements MigrationInterface {
  name = 'CrearTablasClienteYPedido1796100000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "clientes" (
        "id" SERIAL NOT NULL,
        "nombre_completo" character varying(150) NOT NULL,
        "dni" character varying(20) NOT NULL,
        "telefono" character varying(30),
        CONSTRAINT "PK_clientes_id" PRIMARY KEY ("id")
      )
    `);

    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "pedidos" (
        "id" SERIAL NOT NULL,
        "fecha" TIMESTAMP NOT NULL DEFAULT now(),
        "estado" integer NOT NULL DEFAULT 1,
        "observacion" text,
        "cliente_id" integer NOT NULL,
        CONSTRAINT "PK_pedidos_id" PRIMARY KEY ("id"),
        CONSTRAINT "FK_pedidos_cliente" FOREIGN KEY ("cliente_id") REFERENCES "clientes"("id") ON DELETE RESTRICT
      )
    `);

    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "pedido_producto" (
        "id" SERIAL NOT NULL,
        "pedido_id" integer NOT NULL,
        "producto_id" integer NOT NULL,
        "cantidad" integer NOT NULL DEFAULT 1,
        "precio" numeric(10,2) NOT NULL DEFAULT 0,
        CONSTRAINT "PK_pedido_producto_id" PRIMARY KEY ("id"),
        CONSTRAINT "FK_pedido_producto_pedido" FOREIGN KEY ("pedido_id") REFERENCES "pedidos"("id") ON DELETE CASCADE,
        CONSTRAINT "FK_pedido_producto_producto" FOREIGN KEY ("producto_id") REFERENCES "productos"("id") ON DELETE RESTRICT
      )
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE IF EXISTS "pedido_producto"`);
    await queryRunner.query(`DROP TABLE IF EXISTS "pedidos"`);
    await queryRunner.query(`DROP TABLE IF EXISTS "clientes"`);
  }
}
