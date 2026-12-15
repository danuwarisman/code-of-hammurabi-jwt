import { Test, TestingModule } from '@nestjs/testing';
import { JwtService } from '@nestjs/jwt';
import { LawsController } from './laws.controller.js';
import { LawsService } from './laws.service.js';

describe('LawsController', () => {
  let controller: LawsController;
  let service: LawsService;

  const mockLawsService = {
    findAll: async () => [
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
    findOne: async (id: number) => ({
      id,
      pasalNum: 196,
      title: 'Lex Talionis',
      caste: 'Awilum',
      text: 'Eye for an eye',
      logic: 'Proportional',
      isActive: true,
      createdAt: new Date(),
    }),
    create: async (dto: any) => ({ id: 5, ...dto, createdAt: new Date() }),
    update: async (id: number, dto: any) => ({
      id,
      pasalNum: 196,
      title: dto.title || 'Lex Talionis',
      caste: 'Awilum',
      text: 'Eye for an eye',
      logic: 'Proportional',
      isActive: true,
      createdAt: new Date(),
    }),
    remove: async (id: number) => ({
      message: 'Deleted',
      deletedLaw: {
        id,
        pasalNum: 196,
        title: 'Lex Talionis',
        caste: 'Awilum',
        text: 'Eye for an eye',
        logic: 'Proportional',
        isActive: true,
        createdAt: new Date(),
      },
    }),
    stats: async () => ({
      total: 1,
      byCaste: [{ caste: 'Awilum', count: 1 }],
    }),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [LawsController],
      providers: [
        {
          provide: LawsService,
          useValue: mockLawsService,
        },
        {
          // Unit test memanggil controller langsung; guard tidak dievaluasi di sini.
          provide: JwtService,
          useValue: { verifyAsync: vi.fn() },
        },
      ],
    }).compile();

    controller = module.get<LawsController>(LawsController);
    service = module.get<LawsService>(LawsService);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
    expect(service).toBeDefined();
  });

  it('should return all laws on findAll', async () => {
    const laws = await controller.findAll();
    expect(laws).toHaveLength(1);
  });

  it('should return single law on findOne', async () => {
    const law = await controller.findOne(1);
    expect(law.id).toBe(1);
  });

  it('should create new law on create', async () => {
    const created = await controller.create({
      pasalNum: 99,
      title: 'Perkara Saksi Palsu',
      caste: 'Awilum',
      text: 'Barangsiapa bersaksi palsu dalam perkara modal, ia dihukum mati.',
    });
    expect(created.pasalNum).toBe(99);
  });

  it('should update law on update', async () => {
    const updated = await controller.update(1, { title: 'Judul Baru' });
    expect(updated.title).toBe('Judul Baru');
  });

  it('should remove law on remove', async () => {
    const result = await controller.remove(1);
    expect(result.deletedLaw.id).toBe(1);
  });
});
