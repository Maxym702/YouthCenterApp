import { Exclude } from 'class-transformer';
import { UserRole } from '@prisma/client';

export class UserEntity {
  id!: string;
  email!: string;
  role!: UserRole;
  isActive!: boolean;
  createdAt!: Date;

  @Exclude()
  passwordHash!: string;

  constructor(partial: Partial<UserEntity>) {
    Object.assign(this, partial);
  }
}
