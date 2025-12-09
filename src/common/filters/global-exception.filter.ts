import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { Response } from 'express';
import { Prisma } from '@prisma/client';
import { LoggingService } from '../logging/logging.service';

@Catch()
export class GlobalExceptionFilter implements ExceptionFilter {
  constructor(private readonly loggingService: LoggingService) {}

  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest();

    let status = HttpStatus.INTERNAL_SERVER_ERROR;
    let message: string | string[] = 'Internal server error';
    let context = 'GlobalExceptionFilter';

    // 1. Проверяем Prisma ошибки (самые специфичные)
    if (exception instanceof Prisma.PrismaClientKnownRequestError) {
      context = 'PrismaException';
      const prismaResult = this.handlePrismaError(exception);
      status = prismaResult.status;
      message = prismaResult.message;

      this.loggingService.error(
        `Prisma error [${exception.code}]: ${message}`,
        JSON.stringify({
          code: exception.code,
          meta: exception.meta,
          url: request.url,
          method: request.method,
        }),
        context,
      );
    }
    // 2. Проверяем HTTP исключения
    else if (exception instanceof HttpException) {
      context = 'HttpException';
      status = exception.getStatus();
      const exceptionResponse = exception.getResponse();

      if (typeof exceptionResponse === 'string') {
        message = exceptionResponse;
      } else if (
        typeof exceptionResponse === 'object' &&
        'message' in exceptionResponse
      ) {
        message = (exceptionResponse as any).message;
      }

      this.loggingService.error(
        `HTTP ${status} error: ${JSON.stringify(message)}`,
        JSON.stringify({
          url: request.url,
          method: request.method,
          body: request.body,
          params: request.params,
        }),
        context,
      );
    }
    // 3. Все остальные ошибки
    else {
      context = 'UnhandledException';
      if (exception instanceof Error) {
        message = exception.message;
        this.loggingService.error(
          `Unhandled exception: ${message}`,
          exception.stack,
          context,
        );
      } else {
        this.loggingService.error(
          `Unknown error: ${String(exception)}`,
          undefined,
          context,
        );
      }

      // Логируем контекст запроса
      this.loggingService.error(
        `Request context: ${JSON.stringify({
          url: request.url,
          method: request.method,
          body: request.body,
          params: request.params,
          query: request.query,
        })}`,
        undefined,
        context,
      );
    }

    // Возвращаем стандартизированный ответ
    response.status(status).json({
      statusCode: status,
      message,
      timestamp: new Date().toISOString(),
      path: request.url,
    });
  }

  private handlePrismaError(exception: Prisma.PrismaClientKnownRequestError): {
    status: HttpStatus;
    message: string;
  } {
    switch (exception.code) {
      case 'P2002':
        return {
          status: HttpStatus.CONFLICT,
          message: `A record with this ${this.getFieldName(exception)} already exists`,
        };

      case 'P2025':
        return {
          status: HttpStatus.NOT_FOUND,
          message: 'Record not found',
        };

      case 'P2003':
        return {
          status: HttpStatus.BAD_REQUEST,
          message: 'Invalid reference - related record does not exist',
        };

      case 'P2014':
        return {
          status: HttpStatus.BAD_REQUEST,
          message: 'Invalid ID provided',
        };

      default:
        return {
          status: HttpStatus.INTERNAL_SERVER_ERROR,
          message: 'Database error occurred',
        };
    }
  }

  private getFieldName(
    exception: Prisma.PrismaClientKnownRequestError,
  ): string {
    if (exception.meta && exception.meta.target) {
      const target = exception.meta.target as string[];
      return target.join(', ');
    }
    return 'field';
  }
}
