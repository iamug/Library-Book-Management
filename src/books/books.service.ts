import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateBookDto } from './dto/create-book.dto';
import { UpdateBookDto } from './dto/update-book.dto';
import { BooksRepository } from './books.repository';
import { ServiceInputValidatorDto } from 'src/shared/validators/index.validators';
import { BookResponse } from './dto/book-response.dto';
import { FilterBooksDto } from './dto/filter-books.dto';
import { Book } from './schemas/book.schema';
import { PickFromObject } from 'src/shared/utils/index.utils';

@Injectable()
export class BooksService {
  constructor(private readonly booksRepository: BooksRepository) {}

  async create(input: CreateBookDto) {
    await ServiceInputValidatorDto(CreateBookDto, input);
    const isbnExists = await this.booksRepository.findOne({ isbn: input.isbn });
    if (isbnExists) throw new Error('ISBN already exists.');

    const savedBook = await this.booksRepository.create({
      title: input.title,
      author: input.author,
      isbn: input.isbn,
      category: input.category,
    });
    return new BookResponse(savedBook);
  }

  async findOne(id: string) {
    const book = await this.booksRepository.findOne({ _id: id });
    if (!book) return Promise.reject(new NotFoundException('Book does not exist.'));
    return new BookResponse(book);
  }

  async findAll(filter: FilterBooksDto) {
    const { page, limit } = filter;
    const formatQuery = this.booksRepository.buildQueryFromFilter(filter);
    const sort = this.booksRepository.buildSort('_id', 'DESC');
    const { data, meta } = await this.booksRepository.findAndPaginate(formatQuery, { page, limit }, { sort });
    return { data: data.map((item) => new BookResponse(item)), meta };
  }

  async update(id: string, data: UpdateBookDto) {
    await ServiceInputValidatorDto(UpdateBookDto, data);
    const { isbn } = data;
    const [bookExists, similarBook] = await Promise.all([
      this.booksRepository.findOne({ _id: id }),
      isbn ? this.booksRepository.findOne({ isbn }) : null,
    ]);
    if (!bookExists) throw new Error('Invalid book');
    if (similarBook && similarBook._id.toString() !== id) throw new Error('Book with isbn already exists.');
    let updateInput: Partial<Book> = PickFromObject(data, ['author', 'category', 'title', 'isbn']);

    const updatedBook = await this.booksRepository.update(id, updateInput);
    return new BookResponse(updatedBook);
  }

  async remove(id: string) {
    const book = await this.booksRepository.findOne({ _id: id });
    if (!book) throw new Error('Book does not exist.');

    await this.booksRepository.delete(id);
    return { message: 'Book successfully deleted' };
  }
}
