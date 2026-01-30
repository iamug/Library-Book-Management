import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { AbstractRepository } from 'src/shared/common/abstract.repository';
import { Book, BookDocument } from './schemas/book.schema';
import { FilterBooksDto } from './dto/filter-books.dto';
import { FILTEROPERATORS } from 'src/shared/enums/index.enum';
import { getEndOfDay } from 'src/shared/utils/index.utils';

@Injectable()
export class BooksRepository extends AbstractRepository<Book> {
  constructor(@InjectModel(Book.name) private readonly bookModel: Model<BookDocument>) {
    super(bookModel);
  }

  buildQueryFromFilter(filter: FilterBooksDto) {
    const { keyword, author, title, isbns, filterOperator = FILTEROPERATORS.OR } = filter;
    const startDate = filter.startDate;
    const endDate = filter.endDate || getEndOfDay(new Date());

    const query: Parameters<typeof this.findAndPaginate>[0]['where'][] = [];

    if (startDate) query.push({ createdAt: { $gte: startDate, $lte: endDate } });
    if (author) query.push({ author: { $regex: author, $options: 'i' } });
    if (title) query.push({ title: { $regex: title, $options: 'i' } });
    if (isbns?.length > 0) query.push({ isbn: { $in: isbns } });

    if (keyword) {
      query.push({
        $or: [
          { title: { $regex: keyword, $options: 'i' } },
          { author: { $regex: keyword, $options: 'i' } },
          { category: { $regex: keyword, $options: 'i' } },
          { isbn: keyword },
        ],
      });
    }

    return {
      ...(filterOperator === FILTEROPERATORS.OR && query.length > 0 && { $or: query }),
      ...(filterOperator === FILTEROPERATORS.AND && query.length > 0 && { $and: query }),
    };
  }
}
