import { Module } from '@nestjs/common';
import { PrismaService } from '../../prisma.service';
import { PublicStatsController } from './public-stats.controller';
import { PublicStatsService } from './public-stats.service';

@Module({
  controllers: [PublicStatsController],
  providers: [PublicStatsService, PrismaService],
  exports: [PublicStatsService],
})
export class PublicStatsModule {}
