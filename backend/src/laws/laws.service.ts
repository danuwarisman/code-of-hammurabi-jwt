import {
  ConflictException,
  Injectable,
  NotFoundException,
  OnModuleInit,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { CreateLawDto } from './dto/create-law.dto.js';
import { UpdateLawDto } from './dto/update-law.dto.js';
import { Law } from './entities/law.entity.js';
import { PrismaService } from '../prisma/prisma.service.js';

@Injectable()
export class LawsService implements OnModuleInit {
  constructor(private readonly prisma: PrismaService) {}

  async onModuleInit() {
    const count = await this.prisma.law.count();
    if (count > 0) return;
    await this.prisma.law.createMany({
      data: [
        {
          pasalNum: 196,
          caste: 'Awilum',
          title: 'Hukum Mata Ganti Mata (Lex Talionis)',
          text: 'If a man destroy the eye of a man (gentleman), they shall destroy his eye.',
          logic:
            'Membatasi aksi balas dendam keluarga tanpa batas (blood feud) menjadi hukuman proporsional resmi antar-bangsawan.',
          isActive: true,
        },
        {
          pasalNum: 23,
          caste: 'Mushkenum',
          title: 'Ganti Rugi oleh Kas Pemerintah Kota',
          text: 'If the brigand be not captured, the city and governor shall compensate him for whatever was lost.',
          logic:
            'Konsep awal asuransi sosial negara: keamanan wilayah adalah tanggung jawab langsung pemerintah kota.',
          isActive: true,
        },
        {
          pasalNum: 117,
          caste: 'Wardum',
          title: 'Batas Perbudakan Utang (3 Tahun)',
          text: 'For three years they shall work in the house of their master; in the fourth year they shall be given their freedom.',
          logic:
            'Mencegah perbudakan permanen seumur hidup bagi warga Babilonia yang gagal melunasi utang komersial.',
          isActive: true,
        },
        {
          pasalNum: 229,
          caste: 'Awilum',
          title: 'Tanggung Jawab Mutlak Arsitek & Tukang',
          text: 'If a builder build a house and the house collapse and cause the death of the owner, that builder shall be put to death.',
          logic:
            'Perlindungan keselamatan konsumen konstruksi paling ketat di dunia kuno terhadap kelalaian fatal tukang bangunan.',
          isActive: true,
        },
      ],
    });
  }

  async create(createLawDto: CreateLawDto): Promise<Law> {
    try {
      return await this.prisma.law.create({
        data: {
          pasalNum: createLawDto.pasalNum,
          title: createLawDto.title,
          caste: createLawDto.caste,
          text: createLawDto.text,
          logic:
            createLawDto.logic ??
            'Ketentuan hukum resmi dari prasasti monolit Babilonia.',
          isActive: createLawDto.isActive ?? true,
        },
      });
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2002'
      ) {
        throw new ConflictException(
          `Pasal nomor ${createLawDto.pasalNum} sudah terpahat sebelumnya pada prasasti monolit Hammurabi!`,
        );
      }
      throw error;
    }
  }

  async findAll(caste?: string): Promise<Law[]> {
    return this.prisma.law.findMany({
      where: caste ? { caste } : undefined,
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(id: number): Promise<Law> {
    const law = await this.prisma.law.findUnique({ where: { id } });
    if (!law) {
      throw new NotFoundException(
        `Titah hukum dengan ID ${id} tidak ditemukan pada prasasti monolit Hammurabi!`,
      );
    }
    return law;
  }

  async update(id: number, updateLawDto: UpdateLawDto): Promise<Law> {
    await this.findOne(id);
    try {
      return await this.prisma.law.update({
        where: { id },
        data: updateLawDto,
      });
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2002'
      ) {
        throw new ConflictException(
          `Pasal nomor ${updateLawDto.pasalNum} sudah digunakan oleh titah hukum lain pada prasasti!`,
        );
      }
      throw error;
    }
  }

  async remove(id: number): Promise<{ message: string; deletedLaw: Law }> {
    const deletedLaw = await this.findOne(id);
    await this.prisma.law.delete({ where: { id } });
    return {
      message: `Titah hukum pasal ${deletedLaw.pasalNum} berhasil dihapus dari prasasti monolit.`,
      deletedLaw,
    };
  }

  async stats() {
    const [total, byCaste] = await Promise.all([
      this.prisma.law.count(),
      this.prisma.law.groupBy({
        by: ['caste'],
        _count: { _all: true },
      }),
    ]);
    return {
      total,
      byCaste: byCaste.map((item) => ({
        caste: item.caste,
        count: item._count._all,
      })),
    };
  }
}
