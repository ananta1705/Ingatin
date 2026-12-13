import { Transform } from 'class-transformer';
import {
  IsOptional,
  IsString,
  Matches,
  MaxLength,
  MinLength,
} from 'class-validator';

export class UpdateCategoryDto {
  @IsOptional()
  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim() : value,
  )
  @IsString({ message: 'Nama kategori harus berupa teks' })
  @MinLength(1, { message: 'Nama kategori tidak boleh kosong' })
  @MaxLength(50, { message: 'Nama kategori maksimal 50 karakter' })
  name?: string;

  @IsOptional()
  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim().toUpperCase() : value,
  )
  @IsString({ message: 'Warna kategori harus berupa kode hex' })
  @Matches(/^#[0-9A-Fa-f]{6}$/, {
    message: 'Warna kategori harus berformat hex, misalnya #3B82F6',
  })
  color?: string;
}
