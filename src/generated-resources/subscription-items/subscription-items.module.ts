import { Module } from '@nestjs/common';
import { PrismaService } from '../../prisma.service';
import { SubscriptionItemsController } from './subscription-items.controller';
import { SubscriptionItemsService } from './subscription-items.service';

@Module({
  controllers: [SubscriptionItemsController],
  providers: [SubscriptionItemsService, PrismaService],
  exports: [SubscriptionItemsService],
})
export class SubscriptionItemsModule {}
