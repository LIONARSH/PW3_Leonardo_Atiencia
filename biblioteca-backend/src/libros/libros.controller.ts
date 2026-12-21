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
import { LibrosService } from './libros.service';
import { CreateLibroDto } from './dto/create-libro.dto';
import { ApiBearerAuth, ApiBody, ApiConsumes, ApiQuery, ApiTags } from '@nestjs/swagger';
import type { Request, Response } from 'express';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import {
  createImageUploadInterceptor,
  createImageValidationPipe,
  sendUploadedImage,
} from '../common/file-upload.util';

@ApiTags('libros')
@Controller('libros')
export class LibrosController {
  constructor(private readonly librosService: LibrosService) {}

  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @Post()
  create(@Body() createLibroDto: CreateLibroDto) {
    return this.librosService.create(createLibroDto);
  }

  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @Get()
  findAll() {
    return this.librosService.findAll();
  }

  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @Get('back')
  @ApiQuery({ name: 'q', required: false, description: 'Filtro de búsqueda por título, autor o ISBN' })
  @ApiQuery({ name: 'sort', required: false, description: 'Ordenamiento por título (asc o desc)', enum: ['asc', 'desc'] })
  @ApiQuery({ name: 'page', required: false, description: 'Número de página', type: Number })
  @ApiQuery({ name: 'limit', required: false, description: 'Cantidad de libros por página', type: Number })
  async backend(@Req() req: Request) {
    const builder = await this.librosService.queryBuilder('libros');
    builder.leftJoinAndSelect('libros.categoria', 'categoria');

    if (req.query.q) {
      builder.where('libros.titulo ILIKE :q OR libros.autor ILIKE :q OR libros.isbn ILIKE :q', {
        q: `%${req.query.q}%`,
      });
    }

    const sort = typeof req.query.sort === 'string' ? req.query.sort.toUpperCase() : '';
    if (sort === 'ASC' || sort === 'DESC') {
      builder.orderBy('libros.titulo', sort);
    } else {
      builder.orderBy('libros.id', 'ASC');
    }

    const page: number = parseInt(req.query.page as any) || 1;
    const limit: number = parseInt(req.query.limit as any) || 10;
    builder.offset((page - 1) * limit).limit(limit);

    const total = await builder.getCount();

    return {
      data: await builder.getMany(),
      total,
      page,
      limit,
      last_page: Math.ceil(total / limit),
    };
  }

  // Ruta pública de lectura de portada para etiquetas <img> del navegador
  @Get('file/:img')
  getArchivoFile(@Param('img') imagen: string, @Res() res: Response) {
    return sendUploadedImage(imagen, res);
  }

  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @Get(':id')
  async findOne(@Param('id') id: string) {
    return this.librosService.findOne(+id);
  }

  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @Patch(':id')
  async update(@Param('id') id: string, @Body() updateLibroDto: any) {
    return this.librosService.update(+id, updateLibroDto);
  }

  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @Delete(':id')
  async remove(@Param('id') id: string) {
    return this.librosService.remove(+id);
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
    return this.librosService.uploadImagen(file, +id);
  }
}
