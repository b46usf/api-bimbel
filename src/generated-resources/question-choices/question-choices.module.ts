import { Module } from '@nestjs/common';
import { PrismaService } from '../../prisma.service';
import { QuestionChoicesController } from './question-choices.controller';
import { QuestionChoicesService } from './question-choices.service';

@Module({
  controllers: [QuestionChoicesController],
  providers: [QuestionChoicesService, PrismaService],
  exports: [QuestionChoicesService],
})
export class QuestionChoicesModule {}
