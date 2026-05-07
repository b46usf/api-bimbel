import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma.service';
import { CreateAttemptAnswerDto } from './dto/create-attempt-answer.dto';
import { UpdateAttemptAnswerDto } from './dto/update-attempt-answer.dto';

@Injectable()
export class AttemptAnswersService {
  constructor(private readonly prisma: PrismaService) {}

  private get client(): any {
    return (this.prisma as any).attemptAnswer;
  }

  async create(dto: CreateAttemptAnswerDto) {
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
      throw new NotFoundException('AttemptAnswer not found');
    }
    return this.sanitize(item);
  }

  async update(id: string, dto: UpdateAttemptAnswerDto) {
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

  private async enforceCreateRules(_dto: CreateAttemptAnswerDto): Promise<void> {
    // TODO(business-rules): add create-time domain checks, permissions, and invariants.
  }

  private async enforceUpdateRules(
    _id: string,
    _dto: UpdateAttemptAnswerDto,
  ): Promise<void> {
    // TODO(business-rules): add update-time domain checks and allowed state transitions.
  }
}
