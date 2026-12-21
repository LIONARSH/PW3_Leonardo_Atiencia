import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn } from 'typeorm';
import { Pedido } from './pedido.entity';
import { Producto } from '../../producto/entities/producto.entity';

@Entity('pedido_producto')
export class PedidoProducto {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ type: 'int' })
  pedido_id!: number;

  @Column({ type: 'int' })
  producto_id!: number;

  @Column({ type: 'int', default: 1 })
  cantidad!: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
  precio!: number;

  @ManyToOne(() => Pedido, (pedido) => pedido.productos, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'pedido_id' })
  pedido!: Pedido;

  @ManyToOne(() => Producto, { eager: true, onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'producto_id' })
  producto!: Producto;
}
