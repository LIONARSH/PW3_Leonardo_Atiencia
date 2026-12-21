import { Entity, Column, PrimaryGeneratedColumn, OneToOne, JoinColumn } from 'typeorm';
import { Usuario } from '../../usuarios/usuario.entity';

@Entity()
export class Persona {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column()
  nombre!: string;

  @Column({ nullable: true })
  apellido!: string;

  @OneToOne(() => Usuario, (usuario) => usuario.persona)
  @JoinColumn()
  usuario!: Usuario;

  get user(): Usuario {
    return this.usuario;
  }

  @Column()
  telefono!: string;
}
