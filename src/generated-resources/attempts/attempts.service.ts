import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma.service';
import { CreateAttemptDto } from './dto/create-attempt.dto';
import { UpdateAttemptDto } from './dto/update-attempt.dto';

@Injectable()
export class AttemptsService {
  constructor(private readonly prisma: PrismaService) {}

  private get client(): any {
    return (this.prisma as any).attempt;
  }

  async create(dto: CreateAttemptDto) {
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

  async findOne(id: string) {
    const item = await this.client.findUnique({
      where: this.toWhereUnique(id),
    });
    if (!item) {
      throw new NotFoundException('Attempt not found');
    }
    return this.sanitize(item);
  }

  async update(id: string, dto: UpdateAttemptDto) {
    await this.findOne(id);
    await this.enforceUpdateRules(id, dto);
    const updated = await this.client.update({
      where: this.toWhereUnique(id),
      data: dto,
    });
    return this.sanitize(updated);
  }

  async remove(id: string) {
    await this.findOne(id);
    await this.client.delete({
      where: this.toWhereUnique(id),
    });
    return { ok: true };
  }

  private toWhereUnique(id: string) {
    return { id: id };
  }

  private sanitize(entity: any) {
    if (!entity || typeof entity !== 'object') {
      return entity;
    }
    const out: any = { ...entity };
    return out;
  }

  private async enforceCreateRules(_dto: CreateAttemptDto): Promise<void> {
    // TODO(business-rules): add create-time domain checks, permissions, and invariants.
  }

  private async enforceUpdateRules(
    _id: string,
    _dto: UpdateAttemptDto,
  ): Promise<void> {
    // TODO(business-rules): add update-time domain checks and allowed state transitions.
  }
}
