import { Module } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { PublicApiController } from './public-api.controller';
import { PublicApiService } from './public-api.service';
import { PublicAuthModule } from '../auth/public-auth.module';

@Module({
  imports: [PublicAuthModule],
  controllers: [PublicApiController],
  providers: [PublicApiService, PrismaService],
  exports: [PublicApiService],
})
export class PublicApiModule {}
