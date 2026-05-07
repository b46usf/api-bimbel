import { Module } from '@nestjs/common';
import { PrismaService } from '../../prisma.service';
import { CohortSchedulesController } from './cohort-schedules.controller';
import { CohortSchedulesService } from './cohort-schedules.service';

@Module({
  controllers: [CohortSchedulesController],
  providers: [CohortSchedulesService, PrismaService],
  exports: [CohortSchedulesService],
})
export class CohortSchedulesModule {}
