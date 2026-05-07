import { Body, Controller, Delete, Get, Param, Post, Put, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { CreateLandingEventDto } from './dto/create-landing-event.dto';
import { UpdateLandingEventDto } from './dto/update-landing-event.dto';
import { LandingEventsService } from './landing-events.service';

@UseGuards(AuthGuard('jwt'))
@Controller('landing-events')
export class LandingEventsController {
  constructor(private readonly service: LandingEventsService) {}

  @Post()
  async create(@Body() body: CreateLandingEventDto) {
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
  async update(@Param('id') id: string, @Body() body: UpdateLandingEventDto) {
    return this.service.update(id, body);
  }

  @Delete(':id')
  async remove(@Param('id') id: string) {
    return this.service.remove(id);
  }
}
