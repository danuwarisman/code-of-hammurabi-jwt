import { IsEmail, IsNotEmpty, IsString, MaxLength } from 'class-validator';

export class LoginDto {
  @IsNotEmpty({ message: 'Email wajib diisi' })
  @IsString({ message: 'Email harus berupa teks' })
  @IsEmail({}, { message: 'Format email tidak valid' })
  @MaxLength(120, { message: 'Email maksimal 120 karakter' })
  email: string;

  @IsNotEmpty({ message: 'Password wajib diisi' })
  @IsString({ message: 'Password harus berupa teks' })
  @MaxLength(72, { message: 'Password maksimal 72 karakter' })
  password: string;
}
