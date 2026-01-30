import { ApiProperty } from '@nestjs/swagger';
import { IsArray, IsOptional, IsString } from 'class-validator';
import { KeywordTimestampAndPaginationAndFilterOperatorQueryParamsDto } from 'src/shared/dto/query-filter.dto';

export class FilterBooksDto extends KeywordTimestampAndPaginationAndFilterOperatorQueryParamsDto {
  @IsOptional()
  @IsString()
  @ApiProperty({ required: false })
  title?: string;

  @IsOptional()
  @IsString()
  @ApiProperty({ required: false })
  author?: string;

  //   @IsOptional()
  //   @IsString()
  //   @ApiProperty({ required: false })
  //   isbn?: string;

  @IsOptional()
  @IsString({ each: true })
  @IsArray()
  @ApiProperty({ required: false, type: String, isArray: true })
  isbns?: string[];
}
