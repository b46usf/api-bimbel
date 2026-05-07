import { Module } from '@nestjs/common';
import { PrismaService } from '../../prisma.service';
import { LandingSectionsController } from './landing-sections.controller';
import { LandingSectionsService } from './landing-sections.service';

@Module({
  controllers: [LandingSectionsController],
  providers: [LandingSectionsService, PrismaService],
  exports: [LandingSectionsService],
})
export class LandingSectionsModule {}
