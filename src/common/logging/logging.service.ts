import { Injectable, LoggerService as NestLoggerService } from '@nestjs/common';

export enum LogLevel {
  ERROR = 0,
  WARN = 1,
  LOG = 2,
  DEBUG = 3,
  VERBOSE = 4,
}

@Injectable()
export class LoggingService implements NestLoggerService {
  private logLevel: LogLevel = LogLevel.VERBOSE;

  setLogLevel(level: LogLevel) {
    this.logLevel = level;
  }

  private shouldLog(level: LogLevel): boolean {
    return level <= this.logLevel;
  }

  private formatMessage(level: string, message: string, context?: string): string {
    const timestamp = new Date().toISOString();
    const contextStr = context ? ` [${context}]` : '';
    return `[${timestamp}] [${level}]${contextStr} ${message}`;
  }

  log(message: string, context?: string) {
    if (this.shouldLog(LogLevel.LOG)) {
      console.log(this.formatMessage('LOG', message, context));
    }
  }

  error(message: string, trace?: string, context?: string) {
    if (this.shouldLog(LogLevel.ERROR)) {
      console.error(this.formatMessage('ERROR', message, context));
      if (trace) {
        console.error(`Stack trace: ${trace}`);
      }
    }
  }

  warn(message: string, context?: string) {
    if (this.shouldLog(LogLevel.WARN)) {
      console.warn(this.formatMessage('WARN', message, context));
    }
  }

  debug(message: string, context?: string) {
    if (this.shouldLog(LogLevel.DEBUG)) {
      console.debug(this.formatMessage('DEBUG', message, context));
    }
  }

  verbose(message: string, context?: string) {
    if (this.shouldLog(LogLevel.VERBOSE)) {
      console.log(this.formatMessage('VERBOSE', message, context));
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

  logResponse(method: string, url: string, statusCode: number, duration: number) {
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
