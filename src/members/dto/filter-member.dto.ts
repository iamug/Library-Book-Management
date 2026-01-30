import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsOptional, IsString } from 'class-validator';
import { KeywordTimestampAndPaginationAndFilterOperatorQueryParamsDto } from 'src/shared/dto/query-filter.dto';

export class FilterMembersDto extends KeywordTimestampAndPaginationAndFilterOperatorQueryParamsDto {
  @IsOptional()
  @IsString()
  @ApiProperty({ required: false })
  name?: string;

  @IsOptional()
  @IsString()
  @IsEmail()
  @ApiProperty({ required: false })
  email?: string;
}
