import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Pedido } from './entities/pedido.entity';
import { PedidoProducto } from './entities/pedido-producto.entity';
import { CreatePedidoDto } from './dto/create-pedido.dto';
import { Cliente } from '../cliente/entities/cliente.entity';
import { Producto } from '../producto/entities/producto.entity';

@Injectable()
export class PedidoService {
  constructor(
    @InjectRepository(Pedido)
    private pedidoRepository: Repository<Pedido>,
    @InjectRepository(PedidoProducto)
    private pedidoProductoRepository: Repository<PedidoProducto>,
    @InjectRepository(Cliente)
    private clienteRepository: Repository<Cliente>,
    @InjectRepository(Producto)
    private productoRepository: Repository<Producto>,
  ) {}

  async create(createPedidoDto: CreatePedidoDto) {
    const cliente = await this.clienteRepository.findOne({
      where: { id: createPedidoDto.cliente_id },
    });
    if (!cliente) {
      throw new NotFoundException(`Cliente con ID ${createPedidoDto.cliente_id} no encontrado`);
    }

    const pedido = this.pedidoRepository.create({
      cliente_id: cliente.id,
      observacion: createPedidoDto.observacion,
      estado: 1,
    });
    const savedPedido = await this.pedidoRepository.save(pedido);

    const detalles: PedidoProducto[] = [];
    for (const item of createPedidoDto.productos) {
      const producto = await this.productoRepository.findOne({
        where: { id: item.producto_id },
      });
      if (!producto) {
        throw new NotFoundException(`Producto con ID ${item.producto_id} no encontrado`);
      }

      const precioUnitario =
        item.precio !== undefined ? parseFloat(String(item.precio)) : Number(producto.precio);

      const detalle = this.pedidoProductoRepository.create({
        pedido_id: savedPedido.id,
        producto_id: producto.id,
        cantidad: item.cantidad || 1,
        precio: isNaN(precioUnitario) ? 0 : precioUnitario,
      });
      detalles.push(await this.pedidoProductoRepository.save(detalle));
    }

    return this.findOne(savedPedido.id);
  }

  findAll() {
    return this.pedidoRepository.find({ order: { id: 'DESC' } });
  }

  async findOne(id: number) {
    const pedido = await this.pedidoRepository.findOne({ where: { id } });
    if (!pedido) {
      throw new NotFoundException(`Pedido con ID ${id} no encontrado`);
    }
    return pedido;
  }

  remove(id: number) {
    return this.pedidoRepository.delete(id);
  }
}
