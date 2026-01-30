import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { AbstractRepository } from 'src/shared/common/abstract.repository';
import { FILTEROPERATORS } from 'src/shared/enums/index.enum';
import { getEndOfDay } from 'src/shared/utils/index.utils';
import { Member, MemberDocument } from './schemas/member.schema';
import { FilterMembersDto } from './dto/filter-member.dto';

@Injectable()
export class MembersRepository extends AbstractRepository<Member> {
  constructor(@InjectModel(Member.name) private readonly memberModel: Model<MemberDocument>) {
    super(memberModel);
  }

  buildQueryFromFilter(filter: FilterMembersDto) {
    const { keyword, name, email, filterOperator = FILTEROPERATORS.OR } = filter;
    const startDate = filter.startDate;
    const endDate = filter.endDate || getEndOfDay(new Date());

    const query: Parameters<typeof this.findAndPaginate>[0]['where'][] = [];

    if (startDate) query.push({ createdAt: { $gte: startDate, $lte: endDate } });
    if (name) query.push({ name: { $regex: name, $options: 'i' } });
    if (email) query.push({ email: { $regex: email, $options: 'i' } });

    if (keyword) {
      query.push({
        $or: [{ name: { $regex: keyword, $options: 'i' } }, { email: { $regex: keyword, $options: 'i' } }],
      });
    }

    return {
      ...(filterOperator === FILTEROPERATORS.OR && query.length > 0 && { $or: query }),
      ...(filterOperator === FILTEROPERATORS.AND && query.length > 0 && { $and: query }),
    };
  }
}
