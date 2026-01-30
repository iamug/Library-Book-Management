import { Controller, Get, Post, Body, Patch, Param, Delete, BadRequestException, Query } from '@nestjs/common';
import { BooksService } from './books.service';
import { CreateBookDto } from './dto/create-book.dto';
import { UpdateBookDto } from './dto/update-book.dto';
import { ValidateMongoId } from 'src/shared/validators/index.validators';
import { FilterBooksDto } from './dto/filter-books.dto';
import { ApiTags } from '@nestjs/swagger';
import { ErrorApiResponse, SuccessApiResponse, SuccessApiResponsePaginated } from 'src/shared/decorators/response/response.decorator';
import { BookResponse } from './dto/book-response.dto';
import { MessageResponseDto } from 'src/shared/dto/success-response.dto';

@ErrorApiResponse()
@ApiTags('books')
@Controller('books')
export class BooksController {
  constructor(private readonly booksService: BooksService) {}

  @SuccessApiResponse(BookResponse)
  @Post()
  create(@Body() createBookDto: CreateBookDto) {
    return this.booksService.create(createBookDto).catch(this.handleError);
  }

  @SuccessApiResponse(BookResponse)
  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.booksService.findOne(id).catch(this.handleError);
  }

  @SuccessApiResponsePaginated(BookResponse)
  @Get()
  findAll(@Query() search: FilterBooksDto) {
    return this.booksService.findAll(search).catch(this.handleError);
  }

  @SuccessApiResponse(BookResponse)
  @Patch(':id')
  update(@Param('id', ValidateMongoId) id: string, @Body() body: UpdateBookDto) {
    return this.booksService.update(id, body).catch(this.handleError);
  }

  @SuccessApiResponse(MessageResponseDto)
  @Delete(':id')
  remove(@Param('id', ValidateMongoId) id: string) {
    return this.booksService.remove(id).catch(this.handleError);
  }

  private handleError(error: Error): never {
    throw new BadRequestException(error?.message || error, { cause: error.stack });
  }
}
