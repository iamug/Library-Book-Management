import { ApiProperty } from '@nestjs/swagger';
import { Book } from '../schemas/book.schema';

export class BookResponse {
  @ApiProperty()
  id: string;

  @ApiProperty()
  title: string;

  @ApiProperty()
  author: string;

  @ApiProperty()
  isbn: string;

  @ApiProperty()
  category: string;

  @ApiProperty()
  availableCopies: number;

  @ApiProperty({ type: Date })
  createdAt?: Date;

  @ApiProperty({ type: Date })
  updatedAt?: Date;

  constructor(user: Book) {
    this.id = user._id.toString();
    this.title = user.title;
    this.author = user.author;
    this.isbn = user.isbn;
    this.category = user.category;
    this.availableCopies = user.availableCopies;
    this.createdAt = user.createdAt;
    this.updatedAt = user.updatedAt;
  }
}
