import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma.service';
import { CreateGradeDto } from './dto/create-grade.dto';
import { UpdateGradeDto } from './dto/update-grade.dto';

@Injectable()
export class GradesService {
  constructor(private readonly prisma: PrismaService) {}

  private get client(): any {
    return (this.prisma as any).grade;
  }

  async create(dto: CreateGradeDto) {
    await this.enforceCreateRules(dto);
    const created = await this.client.create({
      data: dto,
    });
    return this.sanitize(created);
  }

  async findAll() {
    const items = await this.client.findMany();
    return items.map((item: any) => this.sanitize(item));
  }

  async findOne(id: number) {
    const item = await this.client.findUnique({
      where: this.toWhereUnique(id),
    });
    if (!item) {
      throw new NotFoundException('Grade not found');
    }
    return this.sanitize(item);
  }

  async update(id: number, dto: UpdateGradeDto) {
    await this.findOne(id);
    await this.enforceUpdateRules(id, dto);
    const updated = await this.client.update({
      where: this.toWhereUnique(id),
      data: dto,
    });
    return this.sanitize(updated);
  }

  async remove(id: number) {
    await this.findOne(id);
    await this.client.delete({
      where: this.toWhereUnique(id),
    });
    return { ok: true };
  }

  private toWhereUnique(id: number) {
    return { id: id };
  }

  private sanitize(entity: any) {
    if (!entity || typeof entity !== 'object') {
      return entity;
    }
    const out: any = { ...entity };
    return out;
  }

  private async enforceCreateRules(_dto: CreateGradeDto): Promise<void> {
    // TODO(business-rules): add create-time domain checks, permissions, and invariants.
  }

  private async enforceUpdateRules(
    _id: number,
    _dto: UpdateGradeDto,
  ): Promise<void> {
    // TODO(business-rules): add update-time domain checks and allowed state transitions.
  }
}
