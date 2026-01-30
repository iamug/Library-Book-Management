import { ApiProperty } from '@nestjs/swagger';

class ErrorObject {
  @ApiProperty({ description: 'error message can be a string or object' })
  message: string;
}

export class ErrorResponse {
  @ApiProperty({ example: false })
  success: boolean;

  @ApiProperty({ description: 'error message can be a string or object', example: 'error message can be a string or object' })
  message: string | object;

  @ApiProperty({ description: 'error message can be a string or object', example: 'error message can be a string or object' })
  error: string | object;
}

export class APIValidationErrorResponse {
  @ApiProperty({ example: false })
  success: boolean;

  @ApiProperty({ description: 'error message is a string', example: 'Validation Error' })
  message: string | object;

  @ApiProperty({ description: 'errors is an array of strings' })
  errors: Array<string>;

  @ApiProperty({ type: Date })
  timestamp: Date | string;
}
