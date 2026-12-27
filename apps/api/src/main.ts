import { json } from 'express';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.use(json({ limit: '10mb' }));

  const allowedOrigins = (process.env.FRONTEND_URL || '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

  app.enableCors({
    origin: allowedOrigins.length > 0 ? ['http://localhost:3200', ...allowedOrigins] : true,
    credentials: true,
  });

  const port = Number(process.env.PORT || process.env.API_PORT || 4200);
  await app.listen(port, '0.0.0.0');
  console.log(`Ex-ACD Backend API running on port ${port}`);
}
bootstrap();
