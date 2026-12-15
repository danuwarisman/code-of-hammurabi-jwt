import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { AppModule } from '../src/app.module.js';
import { PrismaService } from '../src/prisma/prisma.service.js';

describe('Auth e2e (JWT)', () => {
  let app: INestApplication<App>;
  const email = `jwt-e2e-${Date.now()}@hammurabi.test`;
  const password = 'Hammurabi2026!';
  let accessToken = '';

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
      }),
    );
    await app.init();
  });

  afterAll(async () => {
    try {
      const prisma = app.get(PrismaService);
      await prisma.user.deleteMany({ where: { email } });
    } catch {
      // app bisa saja gagal di beforeAll; jangan bisungkan penanganan uji
    }
    await app?.close();
  });

  it('registrasi menyimpan user tanpa password plaintext', async () => {
    const res = await request(app.getHttpServer())
      .post('/auth/register')
      .send({ name: 'E2E JWT', email, password });

    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({ email, name: 'E2E JWT' });
    expect(res.body).not.toHaveProperty('passwordHash');
    expect(JSON.stringify(res.body)).not.toContain(password);
  });

  it('endpoint privat /laws menolak tanpa token (401)', async () => {
    await request(app.getHttpServer()).get('/laws').expect(401);
  });

  it('login menghasilkan accessToken', async () => {
    const res = await request(app.getHttpServer())
      .post('/auth/login')
      .send({ email, password });

    expect(res.status).toBe(200);
    expect(res.body.accessToken).toEqual(expect.any(String));
    expect(res.body.tokenType).toBe('Bearer');
    accessToken = res.body.accessToken;
  });

  it('endpoint /laws menerima request dengan Authorization Bearer', async () => {
    await request(app.getHttpServer())
      .get('/laws')
      .set('Authorization', `Bearer ${accessToken}`)
      .expect(200);
  });

  it('endpoint /laws menolak token invalid (401)', async () => {
    await request(app.getHttpServer())
      .get('/laws')
      .set('Authorization', 'Bearer token-bukan-jwt-valid')
      .expect(401);
  });

  it('registrasi email duplikat ditolak (409)', async () => {
    await request(app.getHttpServer())
      .post('/auth/register')
      .send({ name: 'Duplikat', email, password })
      .expect(409);
  });
});
