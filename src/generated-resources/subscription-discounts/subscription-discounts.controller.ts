import { Body, Controller, Delete, Get, Param, Post, Put, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { CreateSubscriptionDiscountDto } from './dto/create-subscription-discount.dto';
import { UpdateSubscriptionDiscountDto } from './dto/update-subscription-discount.dto';
import { SubscriptionDiscountsService } from './subscription-discounts.service';

@UseGuards(AuthGuard('jwt'))
@Controller('subscription-discounts')
export class SubscriptionDiscountsController {
  constructor(private readonly service: SubscriptionDiscountsService) {}

  @Post()
  async create(@Body() body: CreateSubscriptionDiscountDto) {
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
  async update(@Param('id') id: string, @Body() body: UpdateSubscriptionDiscountDto) {
    return this.service.update(id, body);
  }

  @Delete(':id')
  async remove(@Param('id') id: string) {
    return this.service.remove(id);
  }
}
