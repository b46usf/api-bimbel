import { Test, TestingModule } from '@nestjs/testing';
import { BranchesController } from './branches.controller';
import { BranchesService } from './branches.service';

describe('BranchesController', () => {
  let controller: BranchesController;
  const mockService = {
    create: jest.fn().mockResolvedValue({ id: 'b1' }),
    findAll: jest.fn().mockResolvedValue([]),
    findOne: jest.fn().mockResolvedValue(null),
    update: jest.fn().mockResolvedValue({ id: 'b1' }),
    remove: jest.fn().mockResolvedValue({ ok: true }),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [BranchesController],
      providers: [{ provide: BranchesService, useValue: mockService }],
    }).compile();

    controller = module.get<BranchesController>(BranchesController);
  });

  it('should create branch', async () => {
    const res = await controller.create({ code: 'x', name: 'y' } as any);
    expect(res).toHaveProperty('id');
  });
});
