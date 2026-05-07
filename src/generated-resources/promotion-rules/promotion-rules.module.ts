import { Module } from '@nestjs/common';
import { PrismaService } from '../../prisma.service';
import { PromotionRulesController } from './promotion-rules.controller';
import { PromotionRulesService } from './promotion-rules.service';

@Module({
  controllers: [PromotionRulesController],
  providers: [PromotionRulesService, PrismaService],
  exports: [PromotionRulesService],
})
export class PromotionRulesModule {}
