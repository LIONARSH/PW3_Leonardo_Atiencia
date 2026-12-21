import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsNotEmpty, IsOptional, IsString, MinLength } from 'class-validator';

export class CreateUsuarioDto {
  @ApiProperty({ description: 'Nombre de usuario', required: false, example: 'Juan Pérez' })
  @IsOptional()
  @IsString({ message: 'El nombre deben ser caracteres' })
  nombre?: string;

  @ApiProperty({ description: 'Nombre de usuario', required: false, example: 'Juan Pérez' })
  @IsOptional()
  @IsString({ message: 'El nombre deben ser caracteres' })
  name?: string;

  @ApiProperty({ description: 'Correo Electronico', example: 'usuario@ejemplo.com' })
  @IsEmail({}, { message: 'El formato debe ser de correo' })
  @IsNotEmpty({ message: 'El correo no debe estar vacio' })
  email!: string;

  @ApiProperty({ description: 'Contraseña de usuario', example: '123456' })
  @MinLength(6, { message: 'La contraseña debe tener como mínimo 6 caracteres' })
  @IsString({ message: 'La contraseña debe ser una cadena' })
  @IsNotEmpty({ message: 'La contraseña no debe estar vacia' })
  password!: string;
}
