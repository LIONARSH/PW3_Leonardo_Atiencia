import { Entity, PrimaryGeneratedColumn, Column, OneToMany } from 'typeorm';
import { Libro } from '../../libros/entities/libro.entity';
import { Producto } from '../../producto/entities/producto.entity';

@Entity('categorias')
export class Categoria {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ type: 'varchar', length: 50 })
  nombre!: string;

  @Column({ type: 'text', nullable: true })
  detalle?: string;

  @OneToMany(() => Libro, (libro) => libro.categoria)
  libros!: Libro[];

  @OneToMany(() => Producto, (producto) => producto.categoria)
  producto!: Producto[];
}
