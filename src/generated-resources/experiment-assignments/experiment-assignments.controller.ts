import { Body, Controller, Delete, Get, Param, Post, Put, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { CreateExperimentAssignmentDto } from './dto/create-experiment-assignment.dto';
import { UpdateExperimentAssignmentDto } from './dto/update-experiment-assignment.dto';
import { ExperimentAssignmentsService } from './experiment-assignments.service';

@UseGuards(AuthGuard('jwt'))
@Controller('experiment-assignments')
export class ExperimentAssignmentsController {
  constructor(private readonly service: ExperimentAssignmentsService) {}

  @Post()
  async create(@Body() body: CreateExperimentAssignmentDto) {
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
  async update(@Param('id') id: string, @Body() body: UpdateExperimentAssignmentDto) {
    return this.service.update(id, body);
  }

  @Delete(':id')
  async remove(@Param('id') id: string) {
    return this.service.remove(id);
  }
}
