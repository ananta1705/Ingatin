import { Type } from 'class-transformer';
import {
  ArrayMinSize,
  IsArray,
  IsOptional,
  IsString,
  Matches,
  ValidateNested,
} from 'class-validator';

export class ApplyTemplateItemDto {
  @IsString({ message: 'ID item template wajib diisi' })
  id: string;

  @IsOptional()
  @IsString()
  @Matches(/^([01]\d|2[0-3]):[0-5]\d$/, {
    message: 'Format jam harus HH:MM (00:00 - 23:59)',
  })
  time?: string;
}

export class ApplyTemplateDto {
  @IsArray({ message: 'Daftar item harus berupa array' })
  @ArrayMinSize(1, { message: 'Pilih minimal satu item rutinitas' })
  @ValidateNested({ each: true })
  @Type(() => ApplyTemplateItemDto)
  items: ApplyTemplateItemDto[];
}
