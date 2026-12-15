import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString, IsUUID, MaxLength } from 'class-validator';

export class CreateJournalEntryDto {
  @ApiPropertyOptional({
    format: 'uuid',
    description: 'Unique per capture; reuse only to retry the same draft.',
  })
  @IsOptional()
  @IsUUID('4')
  readonly captureId?: string;
  @ApiPropertyOptional({ maxLength: 200, nullable: true })
  @IsOptional()
  @IsString()
  @MaxLength(200)
  readonly title?: string | null;

  @ApiPropertyOptional({ default: '' })
  @IsOptional()
  @IsString()
  readonly content?: string;
}
