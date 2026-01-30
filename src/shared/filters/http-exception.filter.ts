import { ArgumentsHost, Catch, ExceptionFilter, HttpException, HttpStatus, InternalServerErrorException, Logger } from '@nestjs/common';
import { Response, Request } from 'express';
import appConfig from '../config/index.config';

const PrivateErrorNames = [
  'CastError',
  'Cannot read properties of null',
  'Cannot read properties of undefined',
  'undefined',
  'duplicate key error',
  'E11000',
  'PrismaClient',
  'PrismaClientKnownRequestError',
  'Prisma',
  'prisma',
  'PrismaClientValidationError',
];

const checkIfPrivateError = (exception: any) => {
  if (exception instanceof InternalServerErrorException) {
    return true;
  }

  if (
    PrivateErrorNames.includes(exception?.cause?.name) ||
    PrivateErrorNames.includes(exception?.cause?.message) ||
    PrivateErrorNames.includes(exception?.message)
  ) {
    return true;
  }

  const privateErrorExistsInException = PrivateErrorNames.find(
    (element) =>
      exception?.cause?.name?.toString().includes(element) ||
      exception?.cause?.message?.toString().includes(element) ||
      exception?.message?.toString().includes(element),
  );
  return !!privateErrorExistsInException;
};

@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(HttpExceptionFilter.name);

  catch(exception: HttpException, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();

    const isHttpException = exception instanceof HttpException;
    const isDevEnvironment = appConfig().app_env === 'development';

    if (checkIfPrivateError(exception)) {
      console.error({ cause: exception.cause, message: exception.toString(), stack: exception.stack });

      this.logger.fatal('Private Error', { cause: exception.cause, stack: exception.stack });
      // this.logger.error('Private Error stack', exception.stack);
      // this.logger.verbose('Private Error exception', exception);
      // this.logger.error(exception, exception.stack, exception.cause);

      const message = 'Unexpected Server Error';
      return response.status((isHttpException && exception.getStatus()) || HttpStatus.INTERNAL_SERVER_ERROR).json({
        success: false,
        message,
        ...(isDevEnvironment && { error: exception }),
        timestamp: new Date().toISOString(),
      });
    }

    const request = ctx.getRequest<Request>();

    const exceptionStatus =
      exception?.['response']?.['response']?.statusCode ||
      exception?.['response']?.status ||
      (isHttpException && exception.getStatus()) ||
      HttpStatus.EXPECTATION_FAILED;
    const exceptionResponse: any = isHttpException
      ? exception.getResponse()
      : { message: exception?.['message'] || exception || 'Unexpected Server Error' };

    const isValidationError = exceptionStatus === HttpStatus.UNPROCESSABLE_ENTITY && Array.isArray(exceptionResponse?.message);
    const message = isValidationError ? 'Validation Error' : exceptionResponse?.message || exceptionResponse;

    response.status(exceptionStatus).json({
      success: false,
      message,
      ...(isValidationError && { errors: exceptionResponse?.message }),
      ...(isDevEnvironment && { error: exception }),
      timestamp: new Date().toISOString(),
    });
  }
}
