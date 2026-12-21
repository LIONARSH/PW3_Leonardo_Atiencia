import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsNotEmpty, IsString } from 'class-validator';

export class LoginAuthDto {
  @ApiProperty({ description: 'Correo Electronico', example: 'admin@gmail.com' })
  @IsEmail({}, { message: 'El formato debe ser de correo' })
  @IsNotEmpty({ message: 'El correo no debe estar vacio' })
  email!: string;

  @ApiProperty({ description: 'Contraseña de usuario', example: '123456' })
  @IsString({ message: 'La contraseña debe ser una cadena' })
  @IsNotEmpty({ message: 'La contraseña no debe estar vacia' })
  password!: string;
}
