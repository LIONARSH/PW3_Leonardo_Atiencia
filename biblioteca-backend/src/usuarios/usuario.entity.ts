import { Entity, Column, PrimaryGeneratedColumn, OneToOne } from 'typeorm';
import { Persona } from '../persona/entities/persona.entity';

@Entity('usuarios')
export class Usuario {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ type: 'varchar', length: 50, nullable: true })
  nombre?: string;

  @Column({ type: 'varchar', length: 50, nullable: true })
  name?: string;

  @Column({ type: 'varchar', length: 255, unique: true })
  email!: string;

  @Column({ type: 'varchar', length: 200 })
  password!: string;

  @Column({ nullable: true })
  edad?: number;

  @OneToOne(() => Persona, (persona) => persona.usuario, { cascade: true, nullable: true })
  persona?: Persona;
}

export { Usuario as User };
