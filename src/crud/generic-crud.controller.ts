import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Put,
  Query,
  UseGuards,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { AuthGuard } from '@nestjs/passport';

// whitelist of prisma model client names (case-sensitive)
const ALLOWED_MODELS = new Set([
  'User',
  'Role',
  'UserRole',
  'Branch',
  'Subject',
  'Grade',
  'Course',
  'Module',
  'Lesson',
  // add more model names as you add them to prisma/schema.prisma
]);

@Controller('crud')
export class GenericCrudController {
  constructor(private prisma: PrismaService) {}

  private getClient(model: string) {
    if (!ALLOWED_MODELS.has(model)) throw new BadRequestException('model_not_allowed');
    const client = (this.prisma as any)[model.charAt(0).toLowerCase() + model.slice(1)];
    if (!client) throw new BadRequestException('model_client_not_found');
    return client;
  }

  @UseGuards(AuthGuard('jwt'))
  @Post(':model')
  async create(@Param('model') model: string, @Body() body: any) {
    const client = this.getClient(model);
    return client.create({ data: body });
  }

  @UseGuards(AuthGuard('jwt'))
  @Get(':model')
  async findAll(@Param('model') model: string, @Query('take') take?: string) {
    const client = this.getClient(model);
    const t = take ? parseInt(take, 10) : undefined;
    return client.findMany(t ? { take: t } : {});
  }

  @UseGuards(AuthGuard('jwt'))
  @Get(':model/:id')
  async findOne(@Param('model') model: string, @Param('id') id: string) {
    const client = this.getClient(model);
    return client.findUnique({ where: { id } });
  }

  @UseGuards(AuthGuard('jwt'))
  @Put(':model/:id')
  async update(@Param('model') model: string, @Param('id') id: string, @Body() body: any) {
    const client = this.getClient(model);
    return client.update({ where: { id }, data: body });
  }

  @UseGuards(AuthGuard('jwt'))
  @Delete(':model/:id')
  async remove(@Param('model') model: string, @Param('id') id: string) {
    const client = this.getClient(model);
    await client.delete({ where: { id } });
    return { ok: true };
  }
}
