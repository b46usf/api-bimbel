import { Test, TestingModule } from '@nestjs/testing';
import { UsersService } from './users.service';
import { PrismaService } from '../prisma.service';

describe('UsersService', () => {
  let service: UsersService;
  let prisma: Partial<PrismaService>;

  beforeEach(async () => {
    prisma = {
      user: {
        create: jest.fn().mockResolvedValue({ id: 'uid' }),
        findMany: jest.fn().mockResolvedValue([]),
        findUnique: jest.fn().mockResolvedValue(null),
        update: jest.fn().mockResolvedValue({ id: 'uid' }),
        delete: jest.fn().mockResolvedValue({}),
      },
    } as any;

    const module: TestingModule = await Test.createTestingModule({
      providers: [UsersService, { provide: PrismaService, useValue: prisma }],
    }).compile();

    service = module.get<UsersService>(UsersService);
  });

  it('creates a user', async () => {
    const res = await service.create({ email: 'a@a', password: 'pwd' });
    expect(res).toHaveProperty('id');
    expect((prisma.user as any).create).toHaveBeenCalledWith({
      data: {
        email: 'a@a',
        phone: null,
        passwordHash: expect.any(String),
      },
    });
    expect((prisma.user as any).create.mock.calls[0][0].data.passwordHash).not.toBe('pwd');
  });
});
