import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsString, MinLength } from 'class-validator';

export class ForgotPasswordDto {
  @ApiProperty({ description: 'Correo electronico del usuario', example: 'user@example.com' })
  @IsEmail({}, { message: 'Formato de email inválido' })
  email!: string;

  @ApiProperty({ description: 'Nueva contraseña', example: 'newPass123' })
  @IsString()
  @MinLength(6, { message: 'La contraseña debe tener al menos 6 caracteres' })
  newPassword!: string;
}
