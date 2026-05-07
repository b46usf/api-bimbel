import { Body, Controller, Delete, Get, Param, Post, Put, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { CreatePublicStatDto } from './dto/create-public-stat.dto';
import { UpdatePublicStatDto } from './dto/update-public-stat.dto';
import { PublicStatsService } from './public-stats.service';

@UseGuards(AuthGuard('jwt'))
@Controller('public-stats')
export class PublicStatsController {
  constructor(private readonly service: PublicStatsService) {}

  @Post()
  async create(@Body() body: CreatePublicStatDto) {
    return this.service.create(body);
  }

  @Get()
  async findAll() {
    return this.service.findAll();
  }

  @Get(':key')
  async findOne(@Param('key') key: string) {
    return this.service.findOne(key);
  }

  @Put(':key')
  async update(@Param('key') key: string, @Body() body: UpdatePublicStatDto) {
    return this.service.update(key, body);
  }

  @Delete(':key')
  async remove(@Param('key') key: string) {
    return this.service.remove(key);
  }
}
