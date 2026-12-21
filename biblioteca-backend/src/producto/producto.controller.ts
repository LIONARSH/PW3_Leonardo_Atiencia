import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Req,
  Res,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { ProductoService } from './producto.service';
import { CreateProductoDto } from './dto/create-producto.dto';
import { UpdateProductoDto } from './dto/update-producto.dto';
import { ApiBearerAuth, ApiBody, ApiConsumes, ApiQuery, ApiTags } from '@nestjs/swagger';
import type { Request, Response } from 'express';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import {
  createImageUploadInterceptor,
  createImageValidationPipe,
  sendUploadedImage,
} from '../common/file-upload.util';

@ApiTags('producto')
@Controller('producto')
export class ProductoController {
  constructor(private readonly productoService: ProductoService) {}

  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @Post()
  create(@Body() createProductoDto: CreateProductoDto) {
    return this.productoService.create(createProductoDto);
  }

  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @Get()
  findAll() {
    return this.productoService.findAll();
  }

  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @Get('back')
  @ApiQuery({ name: 'q', required: false, description: 'Filtro de búsqueda por nombre' })
  @ApiQuery({ name: 'sort', required: false, description: 'Ordenamiento por precio (asc o desc)', enum: ['asc', 'desc'] })
  @ApiQuery({ name: 'page', required: false, description: 'Número de página', type: Number })
  @ApiQuery({ name: 'limit', required: false, description: 'Cantidad de productos por página', type: Number })
  @ApiQuery({ name: 'categoriaId', required: false, description: 'Filtrar por ID de categoría', type: Number })
  async backend(@Req() req: Request) {
    const builder = await this.productoService.queryBuilder('productos');
    builder.leftJoinAndSelect('productos.categoria', 'categoria');

    if (req.query.q) {
      builder.andWhere('productos.nombre ILIKE :q', { q: `%${req.query.q}%` });
    }

    if (req.query.categoriaId) {
      const catId = parseInt(req.query.categoriaId as any, 10);
      if (!isNaN(catId)) {
        builder.andWhere('productos.categoria_id = :catId', { catId });
      }
    }

    const sort = typeof req.query.sort === 'string' ? req.query.sort.toUpperCase() : '';
    if (sort === 'ASC' || sort === 'DESC') {
      builder.orderBy('productos.precio', sort);
    } else {
      builder.orderBy('productos.id', 'ASC');
    }

    const page: number = parseInt(req.query.page as any) || 1;
    const limit: number = parseInt(req.query.limit as any) || 10;

    builder.offset((page - 1) * limit).limit(limit);

    const total = await builder.getCount();

    return {
      data: await builder.getMany(),
      total: total,
      page,
      limit,
      last_page: Math.ceil(total / limit),
    };
  }

  // Ruta pública de lectura de imagen para etiquetas <img> del navegador
  @Get('file/:img')
  getArchivoFile(@Param('img') imagen: string, @Res() res: Response) {
    return sendUploadedImage(imagen, res);
  }

  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.productoService.findOne(+id);
  }

  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @Patch(':id')
  update(@Param('id') id: string, @Body() updateProductoDto: UpdateProductoDto) {
    return this.productoService.update(+id, updateProductoDto);
  }

  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.productoService.remove(+id);
  }

  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @Post(':id/actualizar-img')
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        imagen: { type: 'string', format: 'binary' },
      },
    },
  })
  @UseInterceptors(createImageUploadInterceptor('imagen'))
  uploadFile(
    @UploadedFile(createImageValidationPipe()) file: Express.Multer.File,
    @Param('id') id: string,
  ) {
    return this.productoService.uploadImagen(file, +id);
  }
}
