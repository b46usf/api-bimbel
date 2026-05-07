import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import * as bcrypt from 'bcryptjs';

@Injectable()
export class UsersService {
  constructor(private prisma: PrismaService) {}

  async create(data: { email?: string; phone?: string; password: string }) {
    const passwordHash = await bcrypt.hash(data.password, 10);
    const user = await this.prisma.user.create({
      data: {
        email: data.email ?? null,
        phone: data.phone ?? null,
        passwordHash,
      },
    });
    return {
      id: user.id,
    };
  }

  async findById(id: string) {
    const u = await this.prisma.user.findUnique({ where: { id } });
    if (!u) return null;
    return {
      id: u.id,
      email: u.email,
      phone: u.phone,
      status: u.status,
      createdAt: u.createdAt,
    };
  }

  async findByEmailOrPhone(identifier: string) {
    const user = await this.prisma.user.findFirst({
      where: {
        OR: [
          { email: { equals: identifier, mode: 'insensitive' } },
          { phone: identifier },
        ],
      },
    });
    if (!user) return null;
    return {
      id: user.id,
      email: user.email,
      phone: user.phone,
      passwordHash: user.passwordHash,
    };
  }

  async findAll() {
    const list = await this.prisma.user.findMany();
    const out = [] as any[];
    for (const u of list) {
      out.push({
        id: u.id,
        email: u.email,
        phone: u.phone,
        status: u.status,
      });
    }
    return out;
  }

  async update(id: string, data: { email?: string; phone?: string; password?: string }) {
    const toUpdate: any = {};
    if (typeof data.email !== 'undefined') toUpdate.email = data.email;
    if (typeof data.phone !== 'undefined') toUpdate.phone = data.phone;
    if (data.password) toUpdate.passwordHash = await bcrypt.hash(data.password, 10);
    const u = await this.prisma.user.update({ where: { id }, data: toUpdate });
    return {
      id: u.id,
      email: u.email,
      phone: u.phone,
    };
  }

  async remove(id: string) {
    await this.prisma.user.delete({ where: { id } });
    return { ok: true };
  }
}
