import { IsEnum } from 'class-validator';
import { MemberStatus } from '@prisma/client';

export class UpdateMemberStatusDto {
  @IsEnum(MemberStatus)
  status!: MemberStatus;
}
