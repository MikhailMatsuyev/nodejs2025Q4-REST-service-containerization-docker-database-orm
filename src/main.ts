import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { SwaggerModule, OpenAPIObject } from '@nestjs/swagger';
import { readFileSync } from 'fs';
import { join } from 'path';
import * as yaml from 'js-yaml';
import { AppModule } from './app.module';
import { LoggingService } from './common/logging/logging.service';
import { GlobalExceptionFilter } from './common/filters/global-exception.filter';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, {
    bufferLogs: true,
  });

  // Получаем LoggingService из контейнера DI
  const loggingService = app.get(LoggingService);

  // Обработка uncaughtException
  process.on('uncaughtException', (error: Error) => {
    loggingService.error(
      `Uncaught Exception: ${error.message}`,
      error.stack,
      'UncaughtException',
    );
    // Даем время записать лог перед завершением
    setTimeout(() => process.exit(1), 1000);
  });

  // Обработка unhandledRejection
  process.on('unhandledRejection', (reason: unknown) => {
    const message = reason instanceof Error ? reason.message : String(reason);
    const stack = reason instanceof Error ? reason.stack : undefined;
    loggingService.error(
      `Unhandled Rejection: ${message}`,
      stack,
      'UnhandledRejection',
    );
  });

  // Используем наш custom logger
  app.useLogger(loggingService);

  // ✅ Используем один универсальный фильтр для всех ошибок
  app.useGlobalFilters(new GlobalExceptionFilter(loggingService));

  // Валидация
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: false,
      transform: true,
    }),
  );

  // Swagger документация
  const openApiPath = join(process.cwd(), 'doc', 'api.yaml');
  const openApiFile = readFileSync(openApiPath, 'utf8');
  const document = yaml.load(openApiFile) as OpenAPIObject;
  SwaggerModule.setup('doc', app, document);

  const port = process.env.PORT || 4000;
  await app.listen(port);

  loggingService.log(
    `Application is running on: http://localhost:${port}`,
    'Bootstrap',
  );
  loggingService.log(
    `Swagger documentation available at: http://localhost:${port}/doc`,
    'Bootstrap',
  );
}

bootstrap();
