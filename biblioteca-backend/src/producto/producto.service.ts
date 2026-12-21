import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateProductoDto } from './dto/create-producto.dto';
import { UpdateProductoDto } from './dto/update-producto.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Producto } from './entities/producto.entity';
import { Repository } from 'typeorm';

@Injectable()
export class ProductoService {
  constructor(
    @InjectRepository(Producto)
    private productoRepository: Repository<Producto>,
  ) {}

  queryBuilder(alias: string) {
    return this.productoRepository.createQueryBuilder(alias);
  }

  create(createProductoDto: CreateProductoDto) {
    const dataToSave: any = { ...createProductoDto };
    if (createProductoDto.categoriaId && !dataToSave.categoria_id) {
      dataToSave.categoria_id = createProductoDto.categoriaId;
    }
    if (createProductoDto.image && !dataToSave.imagen) {
      dataToSave.imagen = createProductoDto.image;
    }
    if (createProductoDto.imagen && !dataToSave.image) {
      dataToSave.image = createProductoDto.imagen;
    }
    if (typeof dataToSave.precio === 'string') {
      dataToSave.precio = parseFloat(dataToSave.precio);
    }
    return this.productoRepository.save(dataToSave);
  }

  findAll() {
    return this.productoRepository.find({
      relations: { categoria: true },
      order: { id: 'asc' },
    });
  }

  findOne(id: number) {
    return this.productoRepository.findOne({
      where: {
        id: id,
      },
    });
  }

  update(id: number, updateProductoDto: UpdateProductoDto) {
    const dataToUpdate: any = { ...updateProductoDto };
    if (updateProductoDto.categoriaId && !dataToUpdate.categoria_id) {
      dataToUpdate.categoria_id = updateProductoDto.categoriaId;
    }
    if (typeof dataToUpdate.precio === 'string') {
      dataToUpdate.precio = parseFloat(dataToUpdate.precio);
    }
    return this.productoRepository.update(id, dataToUpdate);
  }

  remove(id: number) {
    return this.productoRepository.delete(id);
  }

  async uploadImagen(file: Express.Multer.File, id: number) {
    const prod = await this.productoRepository.findOne({ where: { id } });
    if (!prod) {
      throw new NotFoundException(`Producto con ID ${id} no encontrado`);
    }
    await this.productoRepository.update(
      { id },
      { image: file.filename, imagen: file.filename },
    );
    return this.findOne(id);
  }
}
