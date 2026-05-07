import { Body, Controller, Delete, Get, Param, Post, Put, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { CreateSubscriptionItemDto } from './dto/create-subscription-item.dto';
import { UpdateSubscriptionItemDto } from './dto/update-subscription-item.dto';
import { SubscriptionItemsService } from './subscription-items.service';

@UseGuards(AuthGuard('jwt'))
@Controller('subscription-items')
export class SubscriptionItemsController {
  constructor(private readonly service: SubscriptionItemsService) {}

  @Post()
  async create(@Body() body: CreateSubscriptionItemDto) {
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
  async update(@Param('id') id: string, @Body() body: UpdateSubscriptionItemDto) {
    return this.service.update(id, body);
  }

  @Delete(':id')
  async remove(@Param('id') id: string) {
    return this.service.remove(id);
  }
}
