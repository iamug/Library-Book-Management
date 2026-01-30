import { applyDecorators, HttpStatus, Type } from '@nestjs/common';
import { ApiExtraModels, ApiResponse, getSchemaPath } from '@nestjs/swagger';
import { APIValidationErrorResponse, ErrorResponse } from '../../../shared/dto/error-response.dto';
import { SuccessResponse, SuccessResponsePaginated } from '../../../shared/dto/success-response.dto';
import { PaginationMeta } from 'src/shared/common/abstract.interface';


export const SuccessApiResponse = <TModel extends Type<any>>(
  model?: TModel,
  options: { isArray?: boolean; status?: number | HttpStatus; description?: string } = {
    isArray: false,
    status: 200,
    description: '',
  },
) => {
  return applyDecorators(
    ApiExtraModels(model),
    ApiResponse({
      schema: {
        allOf: [
          { $ref: getSchemaPath(SuccessResponse) },
          {
            properties: options?.isArray
              ? {
                  payload: {
                    type: 'array',
                    items: { $ref: getSchemaPath(model) },
                  },
                }
              : {
                  payload: {
                    oneOf: [{ $ref: getSchemaPath(model) }],
                  },
                },
          },
        ],
      },
      status: options.status || 200,
      ...(options.description ? { description: options.description } : []),
    }),
  );
};

export const SuccessApiResponsePaginated = <TModel extends Type<any>>(
  model: TModel,
  options: { status?: number | HttpStatus; meta: boolean } = {
    status: HttpStatus.OK,
    meta: true,
  },
) => {
  return applyDecorators(
    ApiExtraModels(model),
    ApiResponse({
      schema: {
        allOf: [
          { $ref: getSchemaPath(SuccessResponsePaginated) },
          {
            properties: {
              payload: {
                type: 'object',
                properties: {
                  data: {
                    type: 'array',
                    items: { $ref: getSchemaPath(model) },
                  },
                  meta: options.meta && {
                    allOf: [{ $ref: getSchemaPath(PaginationMeta) }],
                  },
                },
              },
            },
          },
        ],
      },
      status: options.status || 200,
    }),
  );
};

export const ErrorApiResponse = (
  options: { status?: number | HttpStatus } = {
    status: 400,
  },
) => {
  return applyDecorators(
    ApiResponse({
      schema: {
        allOf: [{ $ref: getSchemaPath(ErrorResponse) }],
      },
      status: options.status,
    }),
    ApiResponse({
      schema: {
        allOf: [{ $ref: getSchemaPath(APIValidationErrorResponse) }],
      },
      status: 422,
    }),
  );
};

export const ValidationErrorApiResponse = (
  options: { status?: number | HttpStatus } = {
    status: 422,
  },
) => {
  return applyDecorators(
    ApiResponse({
      schema: {
        allOf: [{ $ref: getSchemaPath(APIValidationErrorResponse) }],
      },
      status: options.status,
    }),
  );
};
