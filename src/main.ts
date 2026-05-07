import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { Logger, ValidationPipe } from '@nestjs/common';
import { AllExceptionsFilter } from './filters/http-exception.filter';
import { SwaggerModule } from '@nestjs/swagger';
import type { OpenAPIObject } from '@nestjs/swagger';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { load } from 'js-yaml';

function resolveOpenApiPath(): string {
  const candidates = [
    join(process.cwd(), 'openapi', 'public-v1.yaml'),
    join(__dirname, '..', 'openapi', 'public-v1.yaml'),
    join(__dirname, '..', '..', 'openapi', 'public-v1.yaml'),
  ];

  const openApiPath = candidates.find((candidate) => existsSync(candidate));
  if (!openApiPath) {
    throw new Error(`OpenAPI file not found. Checked: ${candidates.join(', ')}`);
  }

  return openApiPath;
}

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
  app.useGlobalFilters(new AllExceptionsFilter());
  app.enableCors();

  const openApiPath = resolveOpenApiPath();
  const openApiYaml = readFileSync(openApiPath, 'utf8');
  const openApiDocument = load(openApiYaml);
  if (!openApiDocument || typeof openApiDocument !== 'object') {
    throw new Error(`OpenAPI document is invalid: ${openApiPath}`);
  }
  SwaggerModule.setup('docs', app, openApiDocument as OpenAPIObject);

  const port = Number(process.env.PORT ?? 3000);
  await app.listen(port);
  const appUrl = await app.getUrl();
  const docsUrl = `${appUrl.replace(/\/$/, '')}/docs`;
  const localDocsUrl = `http://127.0.0.1:${port}/docs`;
  Logger.log(`OpenAPI docs available at ${docsUrl}`, 'Bootstrap');
  Logger.log(`Local docs URL: ${localDocsUrl}`, 'Bootstrap');
}
bootstrap();
