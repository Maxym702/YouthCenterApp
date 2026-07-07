import { IsEmail, IsString, MinLength } from 'class-validator';

export class LoginDto {
  @IsEmail({}, { message: 'Некоректний формат email' })
  email!: string;

  @IsString()
  @MinLength(1, { message: 'Пароль обовʼязковий' })
  password!: string;
}
