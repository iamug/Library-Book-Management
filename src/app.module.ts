import { MiddlewareConsumer, Module, RequestMethod } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { BooksModule } from './books/books.module';
import appConfig from './shared/config/index.config';
import { ConfigModule } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';
import { ClsStoreKeys } from './shared/constants/index.constant';
import { ClsModule } from 'nestjs-cls';
import { CustomLoggerService } from './shared/logger/logger.service';
import { TraceIdMiddleware } from './shared/middleware/trace-id.middleware';
import { MembersModule } from './members/members.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: ['.env.local', '.env'],
      load: [appConfig],
    }),
    ClsModule.forRoot({
      global: true,
      middleware: {
        mount: true,
        setup: (cls, req: Request, res: Response) => {
          cls.set(ClsStoreKeys.TraceId, req?.[ClsStoreKeys.TraceId]);
        },
      },
    }),
    MongooseModule.forRoot(appConfig().database.uri, { dbName: appConfig().database.name }),
    BooksModule,
    MembersModule,
  ],
  controllers: [AppController],
  providers: [AppService, CustomLoggerService],
})
export class AppModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(TraceIdMiddleware).forRoutes({ path: '*', method: RequestMethod.ALL });
  }
}
