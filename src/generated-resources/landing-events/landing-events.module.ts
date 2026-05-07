import { Module } from '@nestjs/common';
import { PrismaService } from '../../prisma.service';
import { LandingEventsController } from './landing-events.controller';
import { LandingEventsService } from './landing-events.service';

@Module({
  controllers: [LandingEventsController],
  providers: [LandingEventsService, PrismaService],
  exports: [LandingEventsService],
})
export class LandingEventsModule {}
