import { ApiProperty } from '@nestjs/swagger';
import { PaginationMeta } from '../common/abstract.interface';

export class IPaginate<T> {
  @ApiProperty()
  data: T;

  @ApiProperty({ description: 'Pagination meta details' })
  meta: PaginationMeta;
}

export class SuccessResponseStatusOnly {
  @ApiProperty()
  message: string;
}

export class SuccessResponse<TData = any> {
  @ApiProperty({ example: true })
  success: boolean;

  // @ApiProperty({ example: 'The process completed successfully.' })
  // message: string;

  // @ApiProperty()
  payload: TData;
}

export class SuccessResponsePaginated<TData = any> {
  @ApiProperty({ example: true })
  success: boolean;

  // @ApiProperty({ example: 'The process completed successfully.' })
  // message: string;

  //   @ApiProperty()
  data: IPaginate<TData>;
}

export class MessageResponseDto {
  @ApiProperty()
  message: string;
}
