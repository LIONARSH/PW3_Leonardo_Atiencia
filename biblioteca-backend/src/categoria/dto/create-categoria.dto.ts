import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class CreateCategoriaDto {
  @ApiProperty({ description: 'Nombre de la categoría', example: 'Ficción' })
  @IsNotEmpty({ message: 'El nombre no debe estar vacío' })
  @IsString({ message: 'El nombre debe ser una cadena' })
  nombre!: string;

  @ApiProperty({ description: 'Detalle o descripción de la categoría', required: false, example: 'Novelas y relatos de ficción' })
  @IsOptional()
  @IsString({ message: 'El detalle debe ser una cadena' })
  detalle?: string;
}
