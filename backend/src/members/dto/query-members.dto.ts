import { IsEnum, IsOptional, IsString } from 'class-validator';
import { MemberStatus, MembershipType } from '@prisma/client';
import { PaginationQueryDto } from '../../common/dto/pagination-query.dto';

export class QueryMembersDto extends PaginationQueryDto {
  @IsOptional()
  @IsEnum(MemberStatus)
  status?: MemberStatus;

  @IsOptional()
  @IsEnum(MembershipType)
  membershipType?: MembershipType;

  @IsOptional()
  @IsString()
  search?: string;
}
