import { Module } from '@nestjs/common';
import { PrismaService } from '../../prisma.service';
import { AddonPricesController } from './addon-prices.controller';
import { AddonPricesService } from './addon-prices.service';

@Module({
  controllers: [AddonPricesController],
  providers: [AddonPricesService, PrismaService],
  exports: [AddonPricesService],
})
export class AddonPricesModule {}
