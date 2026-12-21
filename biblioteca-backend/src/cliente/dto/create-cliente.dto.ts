import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class CreateClienteDto {
  @ApiProperty({ description: 'Nombre completo del cliente', example: 'Raúl Páez' })
  @IsString()
  @IsNotEmpty()
  nombre_completo!: string;

  @ApiProperty({ description: 'DNI o cédula del cliente', example: '1712641933' })
  @IsString()
  @IsNotEmpty()
  dni!: string;

  @ApiProperty({ description: 'Teléfono del cliente', example: '+593995477883', required: false })
  @IsString()
  @IsOptional()
  telefono?: string;
}
