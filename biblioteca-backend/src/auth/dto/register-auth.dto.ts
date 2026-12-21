import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsNotEmpty, IsString, MinLength } from 'class-validator';

export class RegisterAuthDto {
  @ApiProperty({ description: 'Nombre de usuario', example: 'prueba' })
  @IsString({ message: 'El nombre deben ser caracteres' })
  @IsNotEmpty({ message: 'El nombre no debe estar vacio' })
  name!: string;

  @ApiProperty({ description: 'Correo Electronico', example: 'rp@hm.com' })
  @IsEmail({}, { message: 'El formato debe ser de correo' })
  @IsNotEmpty({ message: 'El correo no debe estar vacio' })
  email!: string;

  @ApiProperty({ description: 'Contraseña de usuario', example: '123456' })
  @MinLength(6, { message: 'La contraseña debe tener como mínimo 6 caracteres' })
  @IsString({ message: 'La contraseña debe ser una cadena' })
  password!: string;
}
