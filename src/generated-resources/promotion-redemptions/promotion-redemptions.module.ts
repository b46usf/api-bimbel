import { Module } from '@nestjs/common';
import { PrismaService } from '../../prisma.service';
import { PromotionRedemptionsController } from './promotion-redemptions.controller';
import { PromotionRedemptionsService } from './promotion-redemptions.service';

@Module({
  controllers: [PromotionRedemptionsController],
  providers: [PromotionRedemptionsService, PrismaService],
  exports: [PromotionRedemptionsService],
})
export class PromotionRedemptionsModule {}
