import { IsDateString, IsOptional, IsString, IsUUID, MaxLength } from 'class-validator';
import { IsEnum } from 'class-validator';
import { MembershipType } from '@prisma/client';

export class CreateMemberDto {
  @IsUUID()
  userId!: string;

  @IsString()
  @MaxLength(100)
  firstName!: string;

  @IsString()
  @MaxLength(100)
  lastName!: string;

  @IsOptional()
  @IsDateString()
  birthDate?: string;

  @IsOptional()
  @IsString()
  @MaxLength(20)
  phone?: string;

  @IsEnum(MembershipType)
  membershipType!: MembershipType;

  @IsDateString()
  joinedAt!: string;

  @IsOptional()
  @IsDateString()
  expiresAt?: string;
}
