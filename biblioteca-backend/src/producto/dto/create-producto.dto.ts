import { ApiProperty } from '@nestjs/swagger';
import { IsBoolean, IsDecimal, IsInt, IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class CreateProductoDto {
  @ApiProperty({ description: 'Nombre del producto', example: 'Impresora Laser' })
  @IsString({ message: 'nombre must be a string' })
  @IsNotEmpty({ message: 'nombre should not be empty' })
  nombre!: string;

  @ApiProperty({ description: 'Precio del producto (formato decimal string)', example: '500.95' })
  @IsDecimal({ decimal_digits: '2' }, { message: 'precio is not a valid decimal number.' })
  @IsNotEmpty({ message: 'precio should not be empty' })
  precio!: string;

  @ApiProperty({ description: 'Stock disponible', example: 12 })
  @IsInt({ message: 'stock must be an integer number' })
  @IsNotEmpty({ message: 'stock should not be empty' })
  stock!: number;

  @ApiProperty({ description: 'URL de la imagen', required: false })
  @IsOptional()
  @IsString()
  imagen?: string;

  @ApiProperty({ description: 'URL de la imagen (alias image)', required: false })
  @IsOptional()
  @IsString()
  image?: string;

  @ApiProperty({ description: 'Descripción detallada', required: false })
  @IsOptional()
  @IsString()
  descripcion?: string;

  @ApiProperty({ description: 'Estado activo o inactivo', required: false, default: true })
  @IsOptional()
  @IsBoolean()
  estado?: boolean;

  @ApiProperty({ description: 'ID de la categoría a la que pertenece', example: 1 })
  @IsInt({ message: 'categoriaId must be an integer number' })
  @IsNotEmpty({ message: 'categoriaId should not be empty' })
  categoriaId!: number;

  @ApiProperty({ description: 'ID de la categoría (alias)', required: false })
  @IsOptional()
  @IsInt()
  categoria_id?: number;
}
