import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  ArrayMinSize,
  IsArray,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsPositive,
  IsString,
  ValidateNested,
} from 'class-validator';

export class PedidoProductoItemDto {
  @ApiProperty({ description: 'ID del producto', example: 3 })
  @IsInt()
  @IsPositive()
  producto_id!: number;

  @ApiProperty({ description: 'Cantidad solicitada', example: 1 })
  @IsInt()
  @IsPositive()
  cantidad!: number;

  @ApiProperty({ description: 'Precio unitario (opcional)', required: false })
  @IsOptional()
  precio?: number | string;

  @ApiProperty({ description: 'Nombre del producto (opcional)', required: false })
  @IsOptional()
  @IsString()
  nombre?: string;
}

export class CreatePedidoDto {
  @ApiProperty({ description: 'ID del cliente', example: 1 })
  @IsInt()
  @IsPositive()
  @IsNotEmpty()
  cliente_id!: number;

  @ApiProperty({ description: 'Observación opcional', required: false })
  @IsOptional()
  @IsString()
  observacion?: string;

  @ApiProperty({ type: [PedidoProductoItemDto] })
  @IsArray()
  @ArrayMinSize(1, { message: 'El pedido debe contener al menos un producto' })
  @ValidateNested({ each: true })
  @Type(() => PedidoProductoItemDto)
  productos!: PedidoProductoItemDto[];
}
