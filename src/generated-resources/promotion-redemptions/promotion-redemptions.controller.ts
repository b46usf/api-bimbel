import { Body, Controller, Delete, Get, Param, Post, Put, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { CreatePromotionRedemptionDto } from './dto/create-promotion-redemption.dto';
import { UpdatePromotionRedemptionDto } from './dto/update-promotion-redemption.dto';
import { PromotionRedemptionsService } from './promotion-redemptions.service';

@UseGuards(AuthGuard('jwt'))
@Controller('promotion-redemptions')
export class PromotionRedemptionsController {
  constructor(private readonly service: PromotionRedemptionsService) {}

  @Post()
  async create(@Body() body: CreatePromotionRedemptionDto) {
    return this.service.create(body);
  }

  @Get()
  async findAll() {
    return this.service.findAll();
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    return this.service.findOne(id);
  }

  @Put(':id')
  async update(@Param('id') id: string, @Body() body: UpdatePromotionRedemptionDto) {
    return this.service.update(id, body);
  }

  @Delete(':id')
  async remove(@Param('id') id: string) {
    return this.service.remove(id);
  }
}
