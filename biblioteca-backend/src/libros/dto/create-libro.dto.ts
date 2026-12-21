import { IsString, IsNotEmpty, IsInt, IsPositive, IsOptional, IsBoolean } from 'class-validator';

export class CreateLibroDto {
  @IsString()
  @IsNotEmpty({ message: 'El título es obligatorio' })
  titulo!: string;

  @IsString()
  @IsNotEmpty({ message: 'El autor es obligatorio' })
  autor!: string;

  @IsString()
  @IsNotEmpty({ message: 'El ISBN es obligatorio' })
  isbn!: string;

  @IsOptional()
  @IsInt({ message: 'categoriaId debe ser un número entero' })
  @IsPositive({ message: 'categoriaId debe ser mayor a 0' })
  categoriaId?: number;

  @IsOptional()
  @IsBoolean()
  disponible?: boolean;
}