import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma.service';
import { CreatePublicStatDto } from './dto/create-public-stat.dto';
import { UpdatePublicStatDto } from './dto/update-public-stat.dto';

@Injectable()
export class PublicStatsService {
  constructor(private readonly prisma: PrismaService) {}

  private get client(): any {
    return (this.prisma as any).publicStat;
  }

  async create(dto: CreatePublicStatDto) {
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

  async findOne(key: string) {
    const item = await this.client.findUnique({
      where: this.toWhereUnique(key),
    });
    if (!item) {
      throw new NotFoundException('PublicStat not found');
    }
    return this.sanitize(item);
  }

  async update(key: string, dto: UpdatePublicStatDto) {
    await this.findOne(key);
    await this.enforceUpdateRules(key, dto);
    const updated = await this.client.update({
      where: this.toWhereUnique(key),
      data: dto,
    });
    return this.sanitize(updated);
  }

  async remove(key: string) {
    await this.findOne(key);
    await this.client.delete({
      where: this.toWhereUnique(key),
    });
    return { ok: true };
  }

  private toWhereUnique(key: string) {
    return { key: key };
  }

  private sanitize(entity: any) {
    if (!entity || typeof entity !== 'object') {
      return entity;
    }
    const out: any = { ...entity };
    return out;
  }

  private async enforceCreateRules(_dto: CreatePublicStatDto): Promise<void> {
    // TODO(business-rules): add create-time domain checks, permissions, and invariants.
  }

  private async enforceUpdateRules(
    _key: string,
    _dto: UpdatePublicStatDto,
  ): Promise<void> {
    // TODO(business-rules): add update-time domain checks and allowed state transitions.
  }
}
