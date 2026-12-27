import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { NestExpressApplication } from '@nestjs/platform-express';
import { existsSync } from 'fs';
import { AppModule } from './app.module';

async function bootstrap() {
  // Local secrets, such as GEMINI_API_KEY. Vercel sets them itself.
  if (existsSync('../.env')) process.loadEnvFile?.('../.env');
  // Only this entry point sets it, never serverless.ts: see host-password.ts.
  process.env.LOCAL_SERVER = '1';
  const app = await NestFactory.create<NestExpressApplication>(AppModule);
  app.useBodyParser('raw', { type: 'image/*', limit: '15mb' });
  app.enableCors();
  app.setGlobalPrefix('api');
  app.useGlobalPipes(new ValidationPipe({ transform: true, whitelist: true }));
  const port = process.env.PORT ? Number(process.env.PORT) : 3001;
  await app.listen(port);
  // eslint-disable-next-line no-console
  console.log(`Server listening on http://localhost:${port}/api`);
}

bootstrap();
