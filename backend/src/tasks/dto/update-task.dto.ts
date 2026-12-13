import { Transform } from 'class-transformer';
import {
  ArrayMaxSize,
  IsArray,
  IsEnum,
  IsInt,
  IsISO8601,
  IsOptional,
  IsString,
  IsUrl,
  IsUUID,
  Max,
  MaxLength,
  Min,
  MinLength,
} from 'class-validator';
import { RepeatRule, TaskPriority, TaskStatus } from '../task.enums.js';

export class UpdateTaskDto {
  @IsOptional()
  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim() : value,
  )
  @IsString({ message: 'Judul tugas harus berupa teks' })
  @MinLength(1, { message: 'Judul tugas tidak boleh kosong' })
  @MaxLength(120, { message: 'Judul tugas maksimal 120 karakter' })
  title?: string;

  @IsOptional()
  @Transform(({ value }: { value: unknown }) => {
    if (typeof value !== 'string') return value;
    const trimmed = value.trim();
    return trimmed === '' ? null : trimmed;
  })
  @IsString({ message: 'Deskripsi harus berupa teks' })
  @MaxLength(2000, { message: 'Deskripsi maksimal 2000 karakter' })
  description?: string | null;

  @IsOptional()
  @IsISO8601(
    { strict: true },
    { message: 'Tanggal deadline (dueAt) harus berformat ISO 8601 yang valid' },
  )
  dueAt?: string;

  @IsOptional()
  @Transform(({ value }: { value: unknown }) =>
    value === '' ? null : value,
  )
  @IsUUID('4', { message: 'categoryId harus berupa UUID yang valid' })
  categoryId?: string | null;

  @IsOptional()
  @IsEnum(TaskPriority, {
    message: 'Prioritas harus bernilai low, medium, atau high',
  })
  priority?: TaskPriority;

  @IsOptional()
  @IsEnum(TaskStatus, {
    message: 'Status harus bernilai todo atau done',
  })
  status?: TaskStatus;

  // Mitigasi XSS: hanya izinkan URL berprotokol http/https
  @IsOptional()
  @Transform(({ value }: { value: unknown }) => {
    if (typeof value !== 'string') return value;
    const trimmed = value.trim();
    return trimmed === '' ? null : trimmed;
  })
  @IsUrl(
    {
      protocols: ['http', 'https'],
      require_protocol: true,
      require_valid_protocol: true,
    },
    { message: 'Link harus berupa URL http:// atau https:// yang valid' },
  )
  @MaxLength(500, { message: 'Link maksimal 500 karakter' })
  link?: string | null;

  @IsOptional()
  @IsEnum(RepeatRule, {
    message: 'Aturan berulang tidak valid',
  })
  repeatRule?: RepeatRule;

  @IsOptional()
  @IsArray({ message: 'reminderOffsets harus berupa daftar angka menit' })
  @ArrayMaxSize(10, { message: 'Maksimal 10 pengingat per tugas' })
  @IsInt({ each: true, message: 'Setiap offset pengingat harus berupa bilangan bulat' })
  @Min(0, { each: true, message: 'Offset pengingat tidak boleh negatif' })
  @Max(43200, { each: true, message: 'Offset pengingat maksimal 30 hari' })
  reminderOffsets?: number[];
}
