import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { PublicJwtStrategy } from './public-jwt.strategy';

@Module({
  imports: [
    PassportModule,
    JwtModule.registerAsync({
      useFactory: async () => ({
        secret: process.env.PUBLIC_JWT_SECRET || 'public-secret',
        signOptions: { expiresIn: '30d' },
      }),
    }),
  ],
  providers: [PublicJwtStrategy],
  exports: [JwtModule, PublicJwtStrategy],
})
export class PublicAuthModule {}
