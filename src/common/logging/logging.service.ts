import { Injectable, LoggerService as NestLoggerService } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as fs from 'fs';
import * as path from 'path';

export enum LogLevel {
  ERROR = 0,
  WARN = 1,
  LOG = 2,
  DEBUG = 3,
  VERBOSE = 4,
}

@Injectable()
export class LoggingService implements NestLoggerService {
  private logLevel: LogLevel;
  private readonly logsDir: string;
  private readonly maxFileSizeKB: number;
  private currentLogFile: string;
  private currentErrorFile: string;

  constructor(private configService: ConfigService) {
    // Получаем уровень логирования из env
    const envLogLevel =
      this.configService.get<string>('LOG_LEVEL') || 'VERBOSE';
    this.logLevel = this.parseLogLevel(envLogLevel);

    // Получаем максимальный размер файла из env (в KB)
    this.maxFileSizeKB = parseInt(
      this.configService.get<string>('LOG_MAX_FILE_SIZE_KB') || '100',
      10,
    );

    // Создаём директорию для логов
    this.logsDir = path.join(process.cwd(), 'logs');
    this.ensureLogsDirExists();

    // Инициализируем файлы логов
    this.currentLogFile = this.getLogFilePath('app');
    this.currentErrorFile = this.getLogFilePath('error');
  }

  private parseLogLevel(level: string): LogLevel {
    const levelMap: Record<string, LogLevel> = {
      ERROR: LogLevel.ERROR,
      WARN: LogLevel.WARN,
      LOG: LogLevel.LOG,
      DEBUG: LogLevel.DEBUG,
      VERBOSE: LogLevel.VERBOSE,
    };
    return levelMap[level.toUpperCase()] ?? LogLevel.VERBOSE;
  }

  private ensureLogsDirExists() {
    if (!fs.existsSync(this.logsDir)) {
      fs.mkdirSync(this.logsDir, { recursive: true });
    }
  }

  private getLogFilePath(prefix: string): string {
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    return path.join(this.logsDir, `${prefix}-${timestamp}.log`);
  }

  private checkRotation(filePath: string, prefix: string): string {
    try {
      if (fs.existsSync(filePath)) {
        const stats = fs.statSync(filePath);
        const fileSizeKB = stats.size / 1024;

        if (fileSizeKB >= this.maxFileSizeKB) {
          // Файл превысил лимит, создаём новый
          return this.getLogFilePath(prefix);
        }
      }
    } catch {
      // Если ошибка при проверке, просто возвращаем текущий путь
    }
    return filePath;
  }

  private writeToFile(filePath: string, message: string) {
    try {
      fs.appendFileSync(filePath, message + '\n', 'utf8');
    } catch {
      // Fallback: если не удалось записать в файл, выводим в консоль
      console.error(`Failed to write to log file: ${filePath}`);
    }
  }

  setLogLevel(level: LogLevel) {
    this.logLevel = level;
  }

  private shouldLog(level: LogLevel): boolean {
    return level <= this.logLevel;
  }

  private formatMessage(
    level: string,
    message: string,
    context?: string,
  ): string {
    const timestamp = new Date().toISOString();
    const contextStr = context ? ` [${context}]` : '';
    return `[${timestamp}] [${level}]${contextStr} ${message}`;
  }

  log(message: string, context?: string) {
    if (this.shouldLog(LogLevel.LOG)) {
      const formattedMessage = this.formatMessage('LOG', message, context);
      console.log(formattedMessage);

      // Проверяем ротацию и записываем в файл
      this.currentLogFile = this.checkRotation(this.currentLogFile, 'app');
      this.writeToFile(this.currentLogFile, formattedMessage);
    }
  }

  error(message: string, trace?: string, context?: string) {
    if (this.shouldLog(LogLevel.ERROR)) {
      const formattedMessage = this.formatMessage('ERROR', message, context);
      console.error(formattedMessage);
      if (trace) {
        console.error(`Stack trace: ${trace}`);
      }

      // Проверяем ротацию и записываем в файл ошибок
      this.currentErrorFile = this.checkRotation(
        this.currentErrorFile,
        'error',
      );
      this.writeToFile(
        this.currentErrorFile,
        trace ? `${formattedMessage}\nStack trace: ${trace}` : formattedMessage,
      );

      // Также записываем в общий лог
      this.currentLogFile = this.checkRotation(this.currentLogFile, 'app');
      this.writeToFile(
        this.currentLogFile,
        trace ? `${formattedMessage}\nStack trace: ${trace}` : formattedMessage,
      );
    }
  }

  warn(message: string, context?: string) {
    if (this.shouldLog(LogLevel.WARN)) {
      const formattedMessage = this.formatMessage('WARN', message, context);
      console.warn(formattedMessage);

      // Записываем в файл
      this.currentLogFile = this.checkRotation(this.currentLogFile, 'app');
      this.writeToFile(this.currentLogFile, formattedMessage);
    }
  }

  debug(message: string, context?: string) {
    if (this.shouldLog(LogLevel.DEBUG)) {
      const formattedMessage = this.formatMessage('DEBUG', message, context);
      console.debug(formattedMessage);

      // Записываем в файл
      this.currentLogFile = this.checkRotation(this.currentLogFile, 'app');
      this.writeToFile(this.currentLogFile, formattedMessage);
    }
  }

  verbose(message: string, context?: string) {
    if (this.shouldLog(LogLevel.VERBOSE)) {
      const formattedMessage = this.formatMessage('VERBOSE', message, context);
      console.log(formattedMessage);

      // Записываем в файл
      this.currentLogFile = this.checkRotation(this.currentLogFile, 'app');
      this.writeToFile(this.currentLogFile, formattedMessage);
    }
  }

  // Custom methods for structured logging
  logRequest(method: string, url: string, query?: any, body?: any) {
    const message = JSON.stringify({
      type: 'REQUEST',
      method,
      url,
      query: query || {},
      body: body || {},
    });
    this.log(message, 'HTTP');
  }

  logResponse(
    method: string,
    url: string,
    statusCode: number,
    duration: number,
  ) {
    const message = JSON.stringify({
      type: 'RESPONSE',
      method,
      url,
      statusCode,
      duration: `${duration}ms`,
    });
    this.log(message, 'HTTP');
  }
}
