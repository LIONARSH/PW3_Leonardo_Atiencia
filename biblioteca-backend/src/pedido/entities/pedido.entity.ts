import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  OneToMany,
  JoinColumn,
} from 'typeorm';
import { Cliente } from '../../cliente/entities/cliente.entity';
import { PedidoProducto } from './pedido-producto.entity';

@Entity('pedidos')
export class Pedido {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  fecha!: Date;

  @Column({ type: 'int', default: 1 })
  estado!: number;

  @Column({ type: 'text', nullable: true })
  observacion?: string;

  @Column({ type: 'int' })
  cliente_id!: number;

  @ManyToOne(() => Cliente, { eager: true, onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'cliente_id' })
  cliente!: Cliente;

  @OneToMany(() => PedidoProducto, (detalle) => detalle.pedido, {
    cascade: true,
    eager: true,
  })
  productos!: PedidoProducto[];
}
