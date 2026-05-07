import { Module } from '@nestjs/common';
import { PrismaService } from '../../prisma.service';
import { CohortsController } from './cohorts.controller';
import { CohortsService } from './cohorts.service';

@Module({
  controllers: [CohortsController],
  providers: [CohortsService, PrismaService],
  exports: [CohortsService],
})
export class CohortsModule {}
