import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import helmet from 'helmet';
import { AppModule } from './app.module.js';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Security header (helmet): CSP, X-Content-Type-Options, X-Frame-Options, HSTS, dll.
  app.use(helmet());

  // CORS terbatas ke origin frontend dev agar tidak menerima request dari situs sembarangan.
  app.enableCors({
    origin: ['http://localhost:5173', 'http://127.0.0.1:5173'],
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE,OPTIONS',
    allowedHeaders: 'Content-Type,Authorization',
  });

  // Aktifkan ValidationPipe secara global sesuai ketentuan tugas Bab 9
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      transformOptions: {
        enableImplicitConversion: true,
      },
    }),
  );

  const port = process.env.PORT ?? 3002;
  await app.listen(port);
  console.log(`Hammurabi NestJS Backend running on: http://localhost:${port}`);
}
await bootstrap();
