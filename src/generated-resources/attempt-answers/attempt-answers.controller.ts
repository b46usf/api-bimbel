import { Body, Controller, Delete, Get, Param, Post, Put, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { CreateAttemptAnswerDto } from './dto/create-attempt-answer.dto';
import { UpdateAttemptAnswerDto } from './dto/update-attempt-answer.dto';
import { AttemptAnswersService } from './attempt-answers.service';

@UseGuards(AuthGuard('jwt'))
@Controller('attempt-answers')
export class AttemptAnswersController {
  constructor(private readonly service: AttemptAnswersService) {}

  @Post()
  async create(@Body() body: CreateAttemptAnswerDto) {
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
  async update(@Param('id') id: string, @Body() body: UpdateAttemptAnswerDto) {
    return this.service.update(id, body);
  }

  @Delete(':id')
  async remove(@Param('id') id: string) {
    return this.service.remove(id);
  }
}
