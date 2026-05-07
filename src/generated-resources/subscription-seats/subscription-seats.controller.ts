import { Body, Controller, Delete, Get, Param, Post, Put, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { CreateSubscriptionSeatDto } from './dto/create-subscription-seat.dto';
import { UpdateSubscriptionSeatDto } from './dto/update-subscription-seat.dto';
import { SubscriptionSeatsService } from './subscription-seats.service';

@UseGuards(AuthGuard('jwt'))
@Controller('subscription-seats')
export class SubscriptionSeatsController {
  constructor(private readonly service: SubscriptionSeatsService) {}

  @Post()
  async create(@Body() body: CreateSubscriptionSeatDto) {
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
  async update(@Param('id') id: string, @Body() body: UpdateSubscriptionSeatDto) {
    return this.service.update(id, body);
  }

  @Delete(':id')
  async remove(@Param('id') id: string) {
    return this.service.remove(id);
  }
}
