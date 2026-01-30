import { ConsoleLogger, Injectable, LogLevel, LoggerService as NestLoggerService } from '@nestjs/common';
import { ClsService } from 'nestjs-cls';
import pino from 'pino';
import { CustomClsStore } from '../interfaces/index.interface';
import { ClsStoreKeys } from '../constants/index.constant';

interface LogMessage {
  label: LogLevel;
  logContext?: string;
  message: string;
  timestamp: string;
  context?: Record<string, any>; // Optional additional context
  additionalMeta?: any;
}

@Injectable()
export class CustomLoggerService extends ConsoleLogger implements NestLoggerService {
  private logger: pino.Logger;

  constructor(private readonly cls: ClsService<CustomClsStore>) {
    super('', { timestamp: true });
    const transport = pino.transport({
      targets: [
        // {
        //   target: 'pino-roll',
        //   options: { file: './logs/app.log', frequency: 'daily', mkdir: true, dateFormat: 'yyyy-MM-dd' },
        // },

        {
          target: 'pino-pretty',
          options: {
            colorize: false,
            destination: `./logs/app.pretty.log`,
            // destination: 1,
          },
        },
      ],
    });
    this.logger = pino(
      {
        mixin(_context, level) {
          return { 'level-label': pino.levels.labels[level] };
        },
        timestamp: pino.stdTimeFunctions.isoTime,
        serializers: {
          err: pino.stdSerializers.err,
          error: pino.stdSerializers.err,
        },
      },
      transport,
    );
  }

  log(message, context) {
    const traceId = this.getTraceId();

    this.consoleLog('log', { message, traceId, context, logContext: arguments[2] });

    const log = this.formatLog('log', { message, context, traceId, additionalArgs: arguments[2] });

    this.logger.info(log, context, traceId);
  }
  error(message, context) {
    const traceId = this.getTraceId();

    this.consoleLog('error', { message, traceId, context, logContext: arguments[2] });

    const log = this.formatLog('error', { message, context, traceId, additionalArgs: arguments[2] });

    this.logger.error(log, context, traceId);
  }

  warn(message, context) {
    const traceId = this.getTraceId();

    this.consoleLog('warn', { message, traceId, context, logContext: arguments[2] });

    const log = this.formatLog('warn', { message, context, traceId, additionalArgs: arguments[2] });

    this.logger.warn(log, context);
  }
  debug(message, context) {
    const traceId = this.getTraceId();

    this.consoleLog('debug', { message, traceId, context, logContext: arguments[2] });

    const log = this.formatLog('debug', { message, context, traceId, additionalArgs: arguments[2] });

    this.logger.debug(log, context, traceId);
  }
  verbose(message, context) {
    const traceId = this.getTraceId();

    this.consoleLog('verbose', { message, traceId, context, logContext: arguments[2] });

    const log = this.formatLog('verbose', { message, context, traceId, additionalArgs: arguments[2] });

    this.logger.trace(log, context, traceId);
  }

  fatal(message, context) {
    const traceId = this.getTraceId();

    this.consoleLog('fatal', { message, traceId, context, logContext: arguments[2] });

    const log = this.formatLog('fatal', { message, context, traceId, additionalArgs: arguments[2] });

    this.logger.fatal(log, context, traceId);
  }

  private formatLog(level: LogLevel, { message, context, traceId, additionalArgs }): LogMessage {
    const isAdditionalArgsAString = typeof additionalArgs === 'string';

    const log: LogMessage = {
      label: level,
      message,
      timestamp: new Date().toISOString(),
      context: context,
      additionalMeta: additionalArgs,
      ...(traceId ? { traceId } : {}),
      ...(isAdditionalArgsAString ? { logContext: additionalArgs } : {}),
    };

    // Safely stringify the context, avoiding circular references or overly complex objects
    // try {
    //   if (context) {
    //     const formattedContext = JSON.parse(JSON.stringify(context));
    //     log.context = formattedContext;
    //   }
    // } catch (error) {}

    return log;
  }

  private consoleLog(level: LogLevel, { message, traceId, context, logContext }) {
    if (logContext) {
      super[level](this.attachTraceId(message, traceId), context, logContext);
    } else if (context) {
      super[level](this.attachTraceId(message, traceId), context);
    } else {
      super[level](this.attachTraceId(message, traceId));
    }
  }

  private getTraceId(): string {
    return this.cls.get(ClsStoreKeys.TraceId);
  }

  private attachTraceId(message: string, traceId?: string): string {
    return traceId ? `[${traceId}] ${message}` : message;
  }
}
