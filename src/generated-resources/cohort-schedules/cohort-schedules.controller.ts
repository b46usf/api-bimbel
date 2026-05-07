import { Body, Controller, Delete, Get, Param, Post, Put, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { CreateCohortScheduleDto } from './dto/create-cohort-schedule.dto';
import { UpdateCohortScheduleDto } from './dto/update-cohort-schedule.dto';
import { CohortSchedulesService } from './cohort-schedules.service';

@UseGuards(AuthGuard('jwt'))
@Controller('cohort-schedules')
export class CohortSchedulesController {
  constructor(private readonly service: CohortSchedulesService) {}

  @Post()
  async create(@Body() body: CreateCohortScheduleDto) {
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
  async update(@Param('id') id: string, @Body() body: UpdateCohortScheduleDto) {
    return this.service.update(id, body);
  }

  @Delete(':id')
  async remove(@Param('id') id: string) {
    return this.service.remove(id);
  }
}
