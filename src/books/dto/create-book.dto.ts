import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNumber, IsOptional } from 'class-validator';

export class CreateBookDto {
  @IsString()
  @ApiProperty()
  title: string;

  @IsString()
  @ApiProperty()
  author: string;

  @IsOptional()
  @IsString()
  @ApiProperty({ required: false })
  isbn?: string;

  @IsOptional()
  @IsString()
  @ApiProperty({ required: false })
  category?: string;

  @IsOptional()
  @IsNumber()
  @ApiProperty({ required: false })
  availableCopies?: number;
}
