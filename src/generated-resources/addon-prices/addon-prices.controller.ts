import { Body, Controller, Delete, Get, Param, Post, Put, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { CreateAddonPriceDto } from './dto/create-addon-price.dto';
import { UpdateAddonPriceDto } from './dto/update-addon-price.dto';
import { AddonPricesService } from './addon-prices.service';

@UseGuards(AuthGuard('jwt'))
@Controller('addon-prices')
export class AddonPricesController {
  constructor(private readonly service: AddonPricesService) {}

  @Post()
  async create(@Body() body: CreateAddonPriceDto) {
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
  async update(@Param('id') id: string, @Body() body: UpdateAddonPriceDto) {
    return this.service.update(id, body);
  }

  @Delete(':id')
  async remove(@Param('id') id: string) {
    return this.service.remove(id);
  }
}
