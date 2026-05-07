import { Module } from '@nestjs/common';
import { PrismaService } from '../../prisma.service';
import { AttemptAnswersController } from './attempt-answers.controller';
import { AttemptAnswersService } from './attempt-answers.service';

@Module({
  controllers: [AttemptAnswersController],
  providers: [AttemptAnswersService, PrismaService],
  exports: [AttemptAnswersService],
})
export class AttemptAnswersModule {}
