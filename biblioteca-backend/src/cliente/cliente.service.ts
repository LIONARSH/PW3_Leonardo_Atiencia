import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { ILike, Repository } from 'typeorm';
import { Cliente } from './entities/cliente.entity';
import { CreateClienteDto } from './dto/create-cliente.dto';
import { UpdateClienteDto } from './dto/update-cliente.dto';

@Injectable()
export class ClienteService {
  constructor(
    @InjectRepository(Cliente)
    private clienteRepository: Repository<Cliente>,
  ) {}

  create(createClienteDto: CreateClienteDto) {
    return this.clienteRepository.save(createClienteDto);
  }

  findAll() {
    return this.clienteRepository.find({ order: { id: 'ASC' } });
  }

  async findOne(id: number) {
    const cliente = await this.clienteRepository.findOne({ where: { id } });
    if (!cliente) {
      throw new NotFoundException(`Cliente con ID ${id} no encontrado`);
    }
    return cliente;
  }

  async buscar(buscar: string) {
    const cliente = await this.clienteRepository.findOne({
      where: [
        { dni: ILike(`%${buscar}%`) },
        { nombre_completo: ILike(`%${buscar}%`) },
      ],
    });
    if (!cliente) {
      throw new NotFoundException(`No se encontró ningún cliente con "${buscar}"`);
    }
    return cliente;
  }

  async update(id: number, updateClienteDto: UpdateClienteDto) {
    await this.findOne(id);
    await this.clienteRepository.update(id, updateClienteDto);
    return this.findOne(id);
  }

  remove(id: number) {
    return this.clienteRepository.delete(id);
  }
}
