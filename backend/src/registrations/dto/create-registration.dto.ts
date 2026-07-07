import { IsOptional, IsUUID } from 'class-validator';

export class CreateRegistrationDto {
  @IsUUID()
  eventId!: string;

  @IsOptional()
  @IsUUID()
  memberId?: string;
}
