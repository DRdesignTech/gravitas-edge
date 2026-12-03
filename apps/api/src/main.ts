import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { execFileSync } from 'child_process';
import * as fs from 'fs';
import { AppModule } from './app.module';
import { getCorsOrigins, corsOriginCallback } from './common/cors.util';
import * as express from 'express';
import * as path from 'path';

function runProductionMigrations() {
  const shouldRun =
    (process.env.ENVIRONMENT === 'production' || process.env.AUTO_MIGRATE === 'true') &&
    process.env.SKIP_AUTO_MIGRATE !== 'true' &&
    Boolean(process.env.DATABASE_URL);
  if (!shouldRun) return;

  const schemaCandidates = [
    path.resolve(process.cwd(), 'prisma/schema.prisma'),
    path.resolve(process.cwd(), '../../prisma/schema.prisma'),
    path.resolve(__dirname, '../../../prisma/schema.prisma'),
    path.resolve(__dirname, '../../../../prisma/schema.prisma'),
  ];
  const schemaPath = schemaCandidates.find((candidate) => fs.existsSync(candidate));
  if (!schemaPath) {
    console.warn('[Startup] Skipping prisma migrate deploy: prisma/schema.prisma not found.');
    return;
  }

  let prismaEntry: string;
  try {
    prismaEntry = require.resolve('prisma/build/index.js');
  } catch {
    console.warn('[Startup] Skipping prisma migrate deploy: prisma CLI package not resolved.');
    return;
  }

  console.log(`[Startup] Running prisma migrate deploy (${schemaPath})...`);
  execFileSync(process.execPath, [prismaEntry, 'migrate', 'deploy', '--schema', schemaPath], {
    stdio: 'inherit',
    env: process.env,
  });
  console.log('[Startup] Prisma migrations verified.');
}

async function bootstrap() {
  runProductionMigrations();
  const isProduction = process.env.ENVIRONMENT === 'production';

  const app = await NestFactory.create(AppModule, { rawBody: true });

  // Nest's rawBody option below captures the exact bytes used for Razorpay's
  // signature. Do not add a second stream-consuming middleware here: Express
  // body parsers may already have consumed the request before it runs.

  app.setGlobalPrefix('api');

  const corsOrigins = getCorsOrigins();
  const corsOrigin = corsOriginCallback(corsOrigins);

  app.enableCors({
    origin: corsOrigin,
    credentials: true,
  });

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

  // Serve static files from storage directory (for profile images, resumes, etc.)
  const storagePath = path.resolve(process.env.STORAGE_LOCAL_PATH ?? './storage');
  app.use('/api/storage', express.static(storagePath));

  if (!isProduction) {
    const config = new DocumentBuilder()
      .setTitle('Gravitas Edge Consulting API')
      .setDescription('Gravitas Edge Consulting REST API')
      .setVersion('1.0')
      .addTag('health')
      .addTag('auth')
      .addTag('users')
      .addTag('admin-users')
      .addTag('admin-vaults')
      .addTag('admin-experience-levels')
      .addTag('admin-subscription-plans')
      .addTag('admin-subscriptions')
      .addTag('subscriptions')
      .addTag('vaults')
      .addTag('admin-opportunities')
      .addTag('opportunities')
      .addBearerAuth()
      .build();

    const document = SwaggerModule.createDocument(app, config);
    SwaggerModule.setup('api/docs', app, document);
  }

  const port = process.env.PORT || 5000;
  await app.listen(port, '0.0.0.0');

  console.log(`🚀 API running on: http://localhost:${port}`);
  console.log(
    `📚 Swagger docs: ${isProduction ? 'disabled in production' : `http://localhost:${port}/api/docs`}`,
  );
}

bootstrap();
