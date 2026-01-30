import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateMemberDto } from './dto/create-member.dto';
import { UpdateMemberDto } from './dto/update-member.dto';
import { MemberResponse } from './dto/member-response.dto';
import { MembersRepository } from './members.repository';
import { ServiceInputValidatorDto } from 'src/shared/validators/index.validators';
import { FilterMembersDto } from './dto/filter-member.dto';
import { Member } from './schemas/member.schema';
import { PickFromObject } from 'src/shared/utils/index.utils';

@Injectable()
export class MembersService {
  constructor(private readonly membersRepository: MembersRepository) {}

  async create(input: CreateMemberDto) {
    await ServiceInputValidatorDto(CreateMemberDto, input);
    const emailExists = await this.membersRepository.findOne({ email: input.email });
    if (emailExists) throw new Error('Email address already exists.');

    const savedMemeber = await this.membersRepository.create({
      name: input.name,
      email: input.email,
    });
    return new MemberResponse(savedMemeber);
  }

  async findOne(id: string) {
    const member = await this.membersRepository.findOne({ _id: id });
    if (!member) return Promise.reject(new NotFoundException('Member does not exist.'));
    return new MemberResponse(member);
  }

  async findAll(filter: FilterMembersDto) {
    const { page, limit } = filter;
    const formatQuery = this.membersRepository.buildQueryFromFilter(filter);
    const sort = this.membersRepository.buildSort('_id', 'DESC');
    const { data, meta } = await this.membersRepository.findAndPaginate(formatQuery, { page, limit }, { sort });
    return { data: data.map((item) => new MemberResponse(item)), meta };
  }
  async update(id: string, data: UpdateMemberDto) {
    await ServiceInputValidatorDto(UpdateMemberDto, data);
    const { email } = data;
    const [memberExists, similarMember] = await Promise.all([
      this.membersRepository.findOne({ _id: id }),
      email ? this.membersRepository.findOne({ email }) : null,
    ]);
    if (!memberExists) throw new Error('Invalid member');
    if (similarMember && similarMember._id.toString() !== id) throw new Error('Member with email address already exists.');
    let updateInput: Partial<Member> = PickFromObject(data, ['name', 'email']);

    const updatedMember = await this.membersRepository.update(id, updateInput);
    return new MemberResponse(updatedMember);
  }

  async remove(id: string) {
    const member = await this.membersRepository.findOne({ _id: id });
    if (!member) throw new Error('Member does not exist.');

    await this.membersRepository.delete(id);
    return { message: 'Member successfully deleted' };
  }
}
