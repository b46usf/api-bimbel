import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { UsersService } from '../users/users.service';
import * as bcrypt from 'bcryptjs';

@Injectable()
export class AuthService {
  constructor(private usersService: UsersService, private jwtService: JwtService) {}

  async validateUser(emailOrPhone: string, pass: string) {
    const user = await this.usersService.findByEmailOrPhone(emailOrPhone);
    if (!user) return null;
    const ok = await bcrypt.compare(pass, user.passwordHash);
    if (ok) return user;
    return null;
  }

  async login(user: any) {
    const payload = { sub: user.id };
    return {
      access_token: await this.jwtService.signAsync(payload),
    };
  }
}
