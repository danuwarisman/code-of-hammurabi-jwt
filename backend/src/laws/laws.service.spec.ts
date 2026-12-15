import { Test, TestingModule } from '@nestjs/testing';
import { LawsService } from './laws.service.js';
import { PrismaService } from '../prisma/prisma.service.js';

describe('LawsService', () => {
  let service: LawsService;

  const mockPrismaService = {
    law: {
      count: async () => 4,
      createMany: async () => {},
      findMany: async () => [
        {
          id: 1,
          pasalNum: 196,
          title: 'Lex Talionis',
          caste: 'Awilum',
          text: 'Eye for an eye',
          logic: 'Proportional',
          isActive: true,
          createdAt: new Date(),
        },
      ],
      findUnique: async ({ where }) =>
        where.id === 1
          ? {
              id: 1,
              pasalNum: 196,
              title: 'Lex Talionis',
              caste: 'Awilum',
              text: 'Eye for an eye',
              logic: 'Proportional',
              isActive: true,
              createdAt: new Date(),
            }
          : null,
      create: async ({ data }) => ({
        id: 5,
        ...data,
        createdAt: new Date(),
      }),
      update: async ({ where, data }) => ({
        id: where.id,
        pasalNum: 196,
        title: data.title || 'Lex Talionis',
        caste: 'Awilum',
        text: 'Eye for an eye',
        logic: 'Proportional',
        isActive: true,
        createdAt: new Date(),
      }),
      delete: async ({ where }) => ({
        id: where.id,
        pasalNum: 196,
        title: 'Lex Talionis',
        caste: 'Awilum',
        text: 'Eye for an eye',
        logic: 'Proportional',
        isActive: true,
        createdAt: new Date(),
      }),
      groupBy: async () => [{ caste: 'Awilum', _count: { _all: 1 } }],
    },
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        LawsService,
        {
          provide: PrismaService,
          useValue: mockPrismaService,
        },
      ],
    }).compile();

    service = module.get<LawsService>(LawsService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('should return all laws', async () => {
    const laws = await service.findAll();
    expect(laws).toHaveLength(1);
    expect(laws[0].pasalNum).toBe(196);
  });

  it('should return a law by id', async () => {
    const law = await service.findOne(1);
    expect(law).toBeDefined();
    expect(law.id).toBe(1);
  });

  it('should return stats', async () => {
    const stats = await service.stats();
    expect(stats.total).toBe(4);
    expect(stats.byCaste).toHaveLength(1);
  });
});
