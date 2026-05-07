import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';

@Injectable()
export class PublicJwtStrategy extends PassportStrategy(Strategy, 'public-jwt') {
  constructor() {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: process.env.PUBLIC_JWT_SECRET || 'public-secret',
    });
  }

  async validate(payload: any) {
    if (payload.type !== 'public') {
      throw new Error('Invalid token type');
    }
    return { type: payload.type };
  }
}
