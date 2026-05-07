import { Body, Controller, Delete, Get, Param, Post, Put, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { CreateQuestionChoiceDto } from './dto/create-question-choice.dto';
import { UpdateQuestionChoiceDto } from './dto/update-question-choice.dto';
import { QuestionChoicesService } from './question-choices.service';

@UseGuards(AuthGuard('jwt'))
@Controller('question-choices')
export class QuestionChoicesController {
  constructor(private readonly service: QuestionChoicesService) {}

  @Post()
  async create(@Body() body: CreateQuestionChoiceDto) {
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
  async update(@Param('id') id: string, @Body() body: UpdateQuestionChoiceDto) {
    return this.service.update(id, body);
  }

  @Delete(':id')
  async remove(@Param('id') id: string) {
    return this.service.remove(id);
  }
}
