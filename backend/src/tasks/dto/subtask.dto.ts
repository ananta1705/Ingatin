import { Transform } from 'class-transformer';
import {
  IsBoolean,
  IsInt,
  IsOptional,
  IsString,
  MaxLength,
  Min,
  MinLength,
} from 'class-validator';

export class CreateSubtaskDto {
  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim() : value,
  )
  @IsString({ message: 'Judul subtugas harus berupa teks' })
  @MinLength(1, { message: 'Judul subtugas wajib diisi' })
  @MaxLength(120, { message: 'Judul subtugas maksimal 120 karakter' })
  title: string;

  @IsOptional()
  @IsInt()
  @Min(0)
  position?: number;
}

export class UpdateSubtaskDto {
  @IsOptional()
  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim() : value,
  )
  @IsString({ message: 'Judul subtugas harus berupa teks' })
  @MinLength(1, { message: 'Judul subtugas tidak boleh kosong' })
  @MaxLength(120, { message: 'Judul subtugas maksimal 120 karakter' })
  title?: string;

  @IsOptional()
  @IsBoolean({ message: 'isDone harus bernilai boolean' })
  isDone?: boolean;

  @IsOptional()
  @IsInt()
  @Min(0)
  position?: number;
}
