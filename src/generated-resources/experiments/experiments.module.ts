import { Module } from '@nestjs/common';
import { PrismaService } from '../../prisma.service';
import { ExperimentsController } from './experiments.controller';
import { ExperimentsService } from './experiments.service';

@Module({
  controllers: [ExperimentsController],
  providers: [ExperimentsService, PrismaService],
  exports: [ExperimentsService],
})
export class ExperimentsModule {}
