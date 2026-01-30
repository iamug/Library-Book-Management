import { ApiProperty } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsNumber, IsInt, IsOptional, IsEnum, IsString, IsDateString } from 'class-validator';
import { FILTEROPERATORS } from '../enums/index.enum';
import { ISortOrder, SORTORDERENUM } from '../common/abstract.interface';

export class PaginationQueryParamsDto {
  @ApiProperty({ required: false })
  @IsNumber()
  @IsInt()
  @IsOptional()
  @Transform(({ value }) => +value)
  page: number;

  @ApiProperty({ required: false })
  @IsNumber()
  @IsInt()
  @IsOptional()
  @Transform(({ value }) => +value)
  limit: number;
}

export class PaginationAndFilterOperatorQueryParamsDto extends PaginationQueryParamsDto {
  @IsOptional()
  @IsEnum(FILTEROPERATORS)
  @ApiProperty({ required: false, enum: FILTEROPERATORS })
  filterOperator?: FILTEROPERATORS;
}

export class SortQueryParamsDto {
  @IsOptional()
  @IsEnum(SORTORDERENUM)
  @Transform(({ value }) => (value = value || SORTORDERENUM.DESC))
  @ApiProperty({ required: false, enum: SORTORDERENUM, default: SORTORDERENUM.DESC })
  sortOrder?: ISortOrder;
}

export class TimestampAndPaginationAndFilterOperatorQueryParamsDto extends PaginationAndFilterOperatorQueryParamsDto {
  @ApiProperty({ type: Date, required: false })
  @IsOptional()
  @IsString()
  @IsDateString()
  startDate?: string | Date;

  @ApiProperty({ type: Date, required: false })
  @IsOptional()
  @IsString()
  @IsDateString()
  endDate?: string | Date;
}

export class KeywordTimestampAndPaginationAndFilterOperatorQueryParamsDto extends TimestampAndPaginationAndFilterOperatorQueryParamsDto {
  @IsOptional()
  @IsString()
  @ApiProperty({ required: false })
  keyword?: string;
}
