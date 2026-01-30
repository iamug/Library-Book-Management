import { Injectable, NestInterceptor, ExecutionContext, CallHandler, Logger } from '@nestjs/common';
import { Observable, throwError } from 'rxjs';
import { catchError, tap } from 'rxjs/operators';
import { Request } from 'express';

@Injectable()
export class LoggingInterceptor implements NestInterceptor {
  private readonly logger = new Logger(LoggingInterceptor.name);

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    // const request = context.switchToHttp().getRequest<Request>();
    // const traceId = request['traceId']; // Get the traceId from the request object

    const path = context.getArgs()[0]?.url;
    const method = context.getArgs()[0]?.method;
    const controller = context.getClass().name;
    const pattern = context.getHandler().name;

    const now = Date.now();
    return next.handle().pipe(
      tap((response: any) => {
        Logger.log(`Success => [${method} -- ${path}] =>  [${controller} => ${pattern}] -- After... ${Date.now() - now}ms`);
      }),
      catchError((error) => {
        Logger.error(`Error => [${method} -- ${path}]  =>  [${controller} => ${pattern}] ${error?.message} -- After... ${Date.now() - now}ms`);

        return throwError(() => error);
      }),
    );
  }
}
