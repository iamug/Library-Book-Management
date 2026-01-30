import { ClassSerializerInterceptor, HttpStatus, Logger, ValidationPipe, VersioningType } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { NestFactory, Reflector } from '@nestjs/core';
import { NestExpressApplication } from '@nestjs/platform-express';
import { DocumentBuilder, SwaggerCustomOptions, SwaggerModule } from '@nestjs/swagger';
import * as compression from 'compression';
import helmet from 'helmet';
import { AppModule } from './app.module';
import { APIValidationErrorResponse, ErrorResponse } from './shared/dto/error-response.dto';
import { SuccessResponse, SuccessResponsePaginated } from './shared/dto/success-response.dto';
import { HttpExceptionFilter } from './shared/filters/http-exception.filter';
import { LoggingInterceptor } from './shared/interceptors/logging-request.interceptor';
import { SuccessRequestInterceptor } from './shared/interceptors/success-request.interceptor';
import { CustomLoggerService } from './shared/logger/logger.service';
import appConfig from './shared/config/index.config';
import { PaginationMeta } from './shared/common/abstract.interface';

interface AppConfig {
  port: number;
  node_env: string;
  app_env: string;
  app_env_type: string;
}

class ApplicationBootstrap {
  private app: NestExpressApplication;
  private configService: ConfigService;
  private logger = new Logger(ApplicationBootstrap.name);

  async bootstrap(): Promise<void> {
    try {
      await ConfigModule.envVariablesLoaded;

      this.app = await NestFactory.create<NestExpressApplication>(AppModule, {
        bufferLogs: true,
      });

      this.configService = this.app.get(ConfigService);

      await this.setupApplication();
      await this.startServer();
    } catch (error) {
      this.logger.error('Failed to bootstrap application', error);
      process.exit(1);
    }
  }

  private async setupApplication(): Promise<void> {
    this.setupLogger();
    this.setupGlobalConfiguration();
    this.setupSecurity();
    this.setupParsers();
    this.setupMiddleware();
    this.setupGuardsAndInterceptors();
    this.setupValidation();
    this.setupFilters();
    await this.setupDocumentation();
  }

  private setupLogger(): void {
    this.app.useLogger(this.app.get(CustomLoggerService));
  }

  private setupGlobalConfiguration(): void {
    this.app.setGlobalPrefix('api', { exclude: [] });
    this.app.enableVersioning({
      type: VersioningType.URI,
      defaultVersion: '1',
      prefix: 'v',
    });
    this.app.enableShutdownHooks();
  }

  private setupSecurity(): void {
    this.app.enableCors({
      // TODO setup allowed origins
      // origin: isProduction ? this.getAllowedOrigins() : true, // Allow all in development
      credentials: true,
      methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
      // TODO setup and test allowed headers
      // allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With', 'secret-key', 'public-key'],
    });

    this.app.use(helmet({ frameguard: { action: 'deny' }, hsts: false }));
  }

  private setupParsers(): void {
    const bodyLimit = this.configService.get<string>('BODY_LIMIT', '50mb');

    this.app.useBodyParser('json', { limit: bodyLimit });
    this.app.useBodyParser('urlencoded', {
      limit: bodyLimit,
      extended: true,
    });
    this.app.useBodyParser('raw', { limit: bodyLimit });
  }

  private setupMiddleware(): void {
    this.app.use(
      compression({
        level: 6,
        threshold: 1024,
      }),
    );
  }

  private setupGuardsAndInterceptors(): void {
    const reflector = this.app.get(Reflector);

    // Interceptors - order matters!
    this.app.useGlobalInterceptors(new LoggingInterceptor(), new SuccessRequestInterceptor(reflector), new ClassSerializerInterceptor(reflector));
  }

  private setupValidation(): void {
    this.app.useGlobalPipes(
      new ValidationPipe({
        validateCustomDecorators: true,
        transform: true,
        whitelist: true,
        // forbidNonWhitelisted: true,
        transformOptions: {
          enableImplicitConversion: true,
        },
        errorHttpStatusCode: HttpStatus.UNPROCESSABLE_ENTITY,
        disableErrorMessages: this.isProductionEnvironment(),
      }),
    );
  }

  private setupFilters(): void {
    this.app.useGlobalFilters(new HttpExceptionFilter());
  }

  private async setupDocumentation(): Promise<void> {
    if (this.isProductionEnvironment()) {
      return; // Skip documentation setup in production
    }

    await this.setupMainApiDocumentation();
  }

  private async setupMainApiDocumentation(): Promise<void> {
    const config = new DocumentBuilder()
      .setTitle('Library Book Management')
      .setDescription('Library Book Management Documentation')
      .setVersion('1.0')
      .build();

    const document = SwaggerModule.createDocument(this.app, config, {
      extraModels: [SuccessResponse, SuccessResponsePaginated, ErrorResponse, PaginationMeta, APIValidationErrorResponse],
      deepScanRoutes: true,
    });

    SwaggerModule.setup('api', this.app, document, this.getSwaggerOptions());
  }

  private async startServer(): Promise<void> {
    const appConfig = this.getAppConfig();
    const host = this.isProductionEnvironment() ? '127.0.0.1' : '0.0.0.0';

    await this.app.listen(appConfig.port, host);

    const url = await this.app.getUrl();
    this.logger.log(`🚀 Application is running on: ${url}`);
    this.logger.log(`📚 API Documentation available at: ${url}/api`);
    this.logger.log(`🌍 Environment: ${appConfig.app_env} - ${appConfig.app_env_type} -- ${appConfig.node_env}`);
  }

  private getAppConfig(): AppConfig {
    const appConfigInstance = appConfig();
    return {
      port: appConfigInstance.port,
      node_env: appConfigInstance.node_env,
      app_env: appConfigInstance.app_env,
      app_env_type: appConfigInstance.app_env_type,
    };
  }

  private isProductionEnvironment(): boolean {
    return this.getAppConfig().app_env === 'production';
  }

  private getSwaggerOptions(): SwaggerCustomOptions {
    return {
      swaggerOptions: {
        persistAuthorization: true,
        displayRequestDuration: true,
        docExpansion: 'none',
        filter: true,
        showRequestHeaders: true,
      },
      customSiteTitle: 'API Documentation',
      customfavIcon: '/favicon.ico',
    };
  }
}

async function bootstrap(): Promise<void> {
  const app = new ApplicationBootstrap();
  await app.bootstrap();
}

// Handle unhandled promise rejections
process.on('unhandledRejection', (reason, promise) => {
  Logger.error('Unhandled Rejection at:', promise, 'reason:', reason);
  process.exit(1);
});

// Handle uncaught exceptions
process.on('uncaughtException', (error) => {
  Logger.error('Uncaught Exception:', error);
  process.exit(1);
});

bootstrap();
