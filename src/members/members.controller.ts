import { Controller, Get, Post, Body, Patch, Param, Delete, BadRequestException, Query } from '@nestjs/common';
import { MembersService } from './members.service';
import { CreateMemberDto } from './dto/create-member.dto';
import { UpdateMemberDto } from './dto/update-member.dto';
import { ErrorApiResponse, SuccessApiResponse, SuccessApiResponsePaginated } from 'src/shared/decorators/response/response.decorator';
import { MemberResponse } from './dto/member-response.dto';
import { FilterMembersDto } from './dto/filter-member.dto';
import { ValidateMongoId } from 'src/shared/validators/index.validators';
import { MessageResponseDto } from 'src/shared/dto/success-response.dto';
import { ApiTags } from '@nestjs/swagger';

@ErrorApiResponse()
@ApiTags('Members')
@Controller('members')
export class MembersController {
  constructor(private readonly membersService: MembersService) {}

  @SuccessApiResponse(MemberResponse)
  @Post()
  create(@Body() createBookDto: CreateMemberDto) {
    return this.membersService.create(createBookDto).catch(this.handleError);
  }

  @SuccessApiResponse(MemberResponse)
  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.membersService.findOne(id).catch(this.handleError);
  }

  @SuccessApiResponsePaginated(MemberResponse)
  @Get()
  findAll(@Query() search: FilterMembersDto) {
    return this.membersService.findAll(search).catch(this.handleError);
  }

  @SuccessApiResponse(MemberResponse)
  @Patch(':id')
  update(@Param('id', ValidateMongoId) id: string, @Body() body: UpdateMemberDto) {
    return this.membersService.update(id, body).catch(this.handleError);
  }

  @SuccessApiResponse(MessageResponseDto)
  @Delete(':id')
  remove(@Param('id', ValidateMongoId) id: string) {
    return this.membersService.remove(id).catch(this.handleError);
  }

  private handleError(error: Error): never {
    throw new BadRequestException(error?.message || error, { cause: error.stack });
  }
}
