import { Injectable, NestMiddleware } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';

@Injectable()
export class TraceIdMiddleware implements NestMiddleware {
  use(req: Request, res: Response, next: NextFunction) {
    const traceId = req.headers['x-trace-id'] || (req.headers['x-request-id'] as string) || TraceIdMiddleware.generateTraceId();

    req['traceId'] = traceId;
    res.setHeader('X-App-TraceId', traceId);
    next();
  }

  static generateTraceId(): string {
    return `${Date.now()}-${Math.random().toString(36).substring(2, 12)}-${Math.random().toString(36).substring(2, 12)}`;
    // Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15)
  }
}
