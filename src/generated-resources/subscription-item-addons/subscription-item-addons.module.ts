import { Module } from '@nestjs/common';
import { PrismaService } from '../../prisma.service';
import { SubscriptionItemAddonsController } from './subscription-item-addons.controller';
import { SubscriptionItemAddonsService } from './subscription-item-addons.service';

@Module({
  controllers: [SubscriptionItemAddonsController],
  providers: [SubscriptionItemAddonsService, PrismaService],
  exports: [SubscriptionItemAddonsService],
})
export class SubscriptionItemAddonsModule {}
