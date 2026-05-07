import { Body, Controller, Delete, Get, Param, Post, Put, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { CreateSubscriptionItemAddonDto } from './dto/create-subscription-item-addon.dto';
import { UpdateSubscriptionItemAddonDto } from './dto/update-subscription-item-addon.dto';
import { SubscriptionItemAddonsService } from './subscription-item-addons.service';

@UseGuards(AuthGuard('jwt'))
@Controller('subscription-item-addons')
export class SubscriptionItemAddonsController {
  constructor(private readonly service: SubscriptionItemAddonsService) {}

  @Post()
  async create(@Body() body: CreateSubscriptionItemAddonDto) {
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
  async update(@Param('id') id: string, @Body() body: UpdateSubscriptionItemAddonDto) {
    return this.service.update(id, body);
  }

  @Delete(':id')
  async remove(@Param('id') id: string) {
    return this.service.remove(id);
  }
}
