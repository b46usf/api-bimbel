import { Module } from '@nestjs/common';
import { PrismaService } from '../../prisma.service';
import { SubscriptionDiscountsController } from './subscription-discounts.controller';
import { SubscriptionDiscountsService } from './subscription-discounts.service';

@Module({
  controllers: [SubscriptionDiscountsController],
  providers: [SubscriptionDiscountsService, PrismaService],
  exports: [SubscriptionDiscountsService],
})
export class SubscriptionDiscountsModule {}
