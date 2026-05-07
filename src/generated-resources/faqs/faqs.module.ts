import { Module } from '@nestjs/common';
import { PrismaService } from '../../prisma.service';
import { FaqsController } from './faqs.controller';
import { FaqsService } from './faqs.service';

@Module({
  controllers: [FaqsController],
  providers: [FaqsService, PrismaService],
  exports: [FaqsService],
})
export class FaqsModule {}
