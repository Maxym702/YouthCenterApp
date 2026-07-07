import { IsEmail, IsEnum } from 'class-validator';
import { UserRole } from '@prisma/client';

export class CreateUserDto {
  @IsEmail({}, { message: 'Некоректний формат email' })
  email!: string;

  @IsEnum(UserRole, { message: 'Роль має бути однією з: admin, coordinator, member' })
  role!: UserRole;
}
