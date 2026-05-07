import { Module } from '@nestjs/common';
import { PrismaService } from '../../prisma.service';
import { SubscriptionSeatsController } from './subscription-seats.controller';
import { SubscriptionSeatsService } from './subscription-seats.service';

@Module({
  controllers: [SubscriptionSeatsController],
  providers: [SubscriptionSeatsService, PrismaService],
  exports: [SubscriptionSeatsService],
})
export class SubscriptionSeatsModule {}
