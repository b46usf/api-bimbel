import { Module } from '@nestjs/common';
import { PrismaService } from '../../prisma.service';
import { ExperimentAssignmentsController } from './experiment-assignments.controller';
import { ExperimentAssignmentsService } from './experiment-assignments.service';

@Module({
  controllers: [ExperimentAssignmentsController],
  providers: [ExperimentAssignmentsService, PrismaService],
  exports: [ExperimentAssignmentsService],
})
export class ExperimentAssignmentsModule {}
