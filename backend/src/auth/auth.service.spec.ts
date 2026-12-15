import { Test, TestingModule } from '@nestjs/testing';
import { ConflictException, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { AuthService } from './auth.service';
import { PrismaService } from '../prisma/prisma.service';

describe('AuthService', () => {
  const prisma = {
    user: {
      findUnique: vi.fn(),
      create: vi.fn(),
    },
  };
  const jwt = {
    signAsync: vi.fn(),
  };
  let service: AuthService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: PrismaService, useValue: prisma },
        { provide: JwtService, useValue: jwt },
      ],
    }).compile();

    service = module.get(AuthService);
    vi.clearAllMocks();
  });

  it('menyimpan password sebagai hash bcrypt dan tidak mengembalikan hash', async () => {
    prisma.user.findUnique.mockResolvedValue(null);
    prisma.user.create.mockImplementation(async ({ data }) => ({
      id: 1,
      email: data.email,
      name: data.name,
      createdAt: new Date(),
    }));

    const result = await service.register({
      name: 'Uji JWT',
      email: 'uji@hammurabi.test',
      password: 'Hammurabi2026!',
    });

    expect(result.email).toBe('uji@hammurabi.test');
    expect(result).not.toHaveProperty('passwordHash');

    const createArgs = prisma.user.create.mock.calls[0][0];
    expect(createArgs.data.passwordHash).toMatch(/^\$2[aby]\$/);
    expect(createArgs.data.passwordHash).not.toBe('Hammurabi2026!');
    expect(await bcrypt.compare('Hammurabi2026!', createArgs.data.passwordHash)).toBe(true);
  });

  it('menolak registrasi email duplikat', async () => {
    prisma.user.findUnique.mockResolvedValue({ id: 1 });

    await expect(
      service.register({
        name: 'Duplikat',
        email: 'uji@hammurabi.test',
        password: 'Hammurabi2026!',
      }),
    ).rejects.toThrow(ConflictException);

    expect(prisma.user.create).not.toHaveBeenCalled();
  });

  it('login dengan password salah menolak 401', async () => {
    prisma.user.findUnique.mockResolvedValue({
      id: 1,
      email: 'uji@hammurabi.test',
      name: 'Uji',
      passwordHash: await bcrypt.hash('Hammurabi2026!', 10),
      createdAt: new Date(),
    });

    await expect(
      service.login({
        email: 'uji@hammurabi.test',
        password: 'password-salah',
      }),
    ).rejects.toThrow(UnauthorizedException);

    expect(jwt.signAsync).not.toHaveBeenCalled();
  });

  it('login berhasil menerbitkan accessToken', async () => {
    prisma.user.findUnique.mockResolvedValue({
      id: 1,
      email: 'uji@hammurabi.test',
      name: 'Uji',
      passwordHash: await bcrypt.hash('Hammurabi2026!', 10),
      createdAt: new Date(),
    });
    jwt.signAsync.mockResolvedValue('token-jwt-uji');

    const result = await service.login({
      email: 'UJI@hammurabi.test',
      password: 'Hammurabi2026!',
    });

    expect(result.accessToken).toBe('token-jwt-uji');
    expect(result.tokenType).toBe('Bearer');
    expect(result.expiresIn).toBe(900);
    expect(result.user).not.toHaveProperty('passwordHash');
  });

  it('me mengembalikan pengguna berdasarkan token', async () => {
    prisma.user.findUnique.mockResolvedValue({
      id: 1,
      email: 'uji@hammurabi.test',
      name: 'Uji',
      createdAt: new Date(),
    });

    const result = await service.me(1);

    expect(result.email).toBe('uji@hammurabi.test');
    expect(result).not.toHaveProperty('passwordHash');
  });
});
