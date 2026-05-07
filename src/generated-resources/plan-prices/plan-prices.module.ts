import { Module } from '@nestjs/common';
import { PrismaService } from '../../prisma.service';
import { PlanPricesController } from './plan-prices.controller';
import { PlanPricesService } from './plan-prices.service';

@Module({
  controllers: [PlanPricesController],
  providers: [PlanPricesService, PrismaService],
  exports: [PlanPricesService],
})
export class PlanPricesModule {}
