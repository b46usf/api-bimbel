import { Body, Controller, Delete, Get, Param, Post, Put, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { CreatePromotionRuleDto } from './dto/create-promotion-rule.dto';
import { UpdatePromotionRuleDto } from './dto/update-promotion-rule.dto';
import { PromotionRulesService } from './promotion-rules.service';

@UseGuards(AuthGuard('jwt'))
@Controller('promotion-rules')
export class PromotionRulesController {
  constructor(private readonly service: PromotionRulesService) {}

  @Post()
  async create(@Body() body: CreatePromotionRuleDto) {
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
  async update(@Param('id') id: string, @Body() body: UpdatePromotionRuleDto) {
    return this.service.update(id, body);
  }

  @Delete(':id')
  async remove(@Param('id') id: string) {
    return this.service.remove(id);
  }
}
