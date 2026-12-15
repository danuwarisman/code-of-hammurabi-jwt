import { IsEmail, IsNotEmpty, IsString, MaxLength, MinLength } from 'class-validator';

export class RegisterDto {
  @IsNotEmpty({ message: 'Nama wajib diisi' })
  @IsString({ message: 'Nama harus berupa teks' })
  @MaxLength(80, { message: 'Nama maksimal 80 karakter' })
  name: string;

  @IsNotEmpty({ message: 'Email wajib diisi' })
  @IsString({ message: 'Email harus berupa teks' })
  @IsEmail({}, { message: 'Format email tidak valid' })
  @MaxLength(120, { message: 'Email maksimal 120 karakter' })
  email: string;

  @IsNotEmpty({ message: 'Password wajib diisi' })
  @IsString({ message: 'Password harus berupa teks' })
  @MinLength(8, { message: 'Password minimal 8 karakter' })
  @MaxLength(72, { message: 'Password maksimal 72 karakter' })
  password: string;
}
