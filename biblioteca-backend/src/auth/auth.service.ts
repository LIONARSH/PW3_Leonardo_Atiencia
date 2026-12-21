import { HttpException, Injectable } from '@nestjs/common';
import { LoginAuthDto } from './dto/login-auth.dto';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import { Usuario } from '../usuarios/usuario.entity';
import { Repository } from 'typeorm';
import { RegisterAuthDto } from './dto/register-auth.dto';
import { ForgotPasswordDto } from './dto/forgot-password.dto';
import { hash, compare } from 'bcrypt';

@Injectable()
export class AuthService {
  constructor(
    private jwtService: JwtService,
    @InjectRepository(Usuario) private userRepository: Repository<Usuario>,
  ) {}

  async funRegister(objUser: RegisterAuthDto) {
    const { password } = objUser;
    const plainToHash = await hash(password, 12);
    const userToSave: any = {
      ...objUser,
      password: plainToHash,
    };
    if (objUser.name && !userToSave.nombre) {
      userToSave.nombre = objUser.name;
    }
    return this.userRepository.save(userToSave);
  }

  async resetPassword(dto: ForgotPasswordDto) {
    const { email, newPassword } = dto;
    const user = await this.userRepository.findOne({ where: { email } });
    if (!user) {
      throw new HttpException('Usuario no encontrado', 404);
    }
    const hashed = await hash(newPassword, 12);
    user.password = hashed;
    await this.userRepository.save(user);
    return { message: 'Password updated successfully' };
  }

  async login(credenciales: LoginAuthDto) {
    const { email, password } = credenciales;
    const user = await this.userRepository.findOne({
      where: {
        email: email,
      },
    });

    if (!user) throw new HttpException('Usuario no encontrado', 404);

    const verificarPass = await compare(password, user.password);

    if (!verificarPass) throw new HttpException('Password inválido', 401);

    let payload = { email: user.email, id: user.id };
    const token = this.jwtService.sign(payload);
    return {
      user: user,
      token: token,
      access_token: token,
    };
  }

  async validateUser(email: string, pass: string): Promise<any> {
    const user = await this.userRepository.findOne({ where: { email } });
    if (!user) return null;
    const isMatch = await compare(pass, user.password);
    if (isMatch) {
      const { password, ...result } = user;
      return result;
    }
    return null;
  }
}
