import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  ArrayUnique,
  IsArray,
  IsDefined,
  IsIn,
  IsInt,
  IsOptional,
  IsString,
  IsUUID,
  Max,
  Min,
  ValidateIf,
} from 'class-validator';
import {
  PROJECT_WORK_ITEM_STATUSES,
  type ProjectWorkItemStatus,
} from '@repo/contracts';

export class CreateProjectWorkItemDto {
  @ApiProperty({ maxLength: 200 })
  @IsString()
  readonly title!: string;

  @ApiPropertyOptional({ nullable: true })
  @IsOptional()
  @IsString()
  readonly description?: string | null;
}

export class UpdateProjectWorkItemDto {
  @ApiProperty({ minimum: 1 })
  @IsInt()
  @Min(1)
  readonly expectedRevision!: number;

  @ApiProperty({ maxLength: 200 })
  @IsString()
  readonly title!: string;

  @ApiProperty({ nullable: true })
  @ValidateIf((_object, value: unknown) => value !== null)
  @IsDefined()
  @IsString()
  readonly description!: string | null;
}

export class ChangeProjectWorkItemStatusDto {
  @ApiProperty({ minimum: 1 })
  @IsInt()
  @Min(1)
  readonly expectedRevision!: number;

  @ApiProperty({ enum: PROJECT_WORK_ITEM_STATUSES })
  @IsIn(PROJECT_WORK_ITEM_STATUSES)
  readonly status!: ProjectWorkItemStatus;

  @ApiPropertyOptional({ nullable: true })
  @IsOptional()
  @IsString()
  readonly blockedReason?: string | null;
}

export class ReorderProjectWorkItemBacklogDto {
  @ApiProperty({ minimum: 1 })
  @IsInt()
  @Min(1)
  readonly expectedBacklogRevision!: number;

  @ApiProperty({ type: [String] })
  @IsArray()
  @ArrayUnique()
  @IsUUID('4', { each: true })
  readonly workItemIds!: string[];
}

export class GetProjectWorkItemHistoryQueryDto {
  @ApiPropertyOptional({ default: 1, minimum: 1 })
  @Type(() => Number)
  @IsOptional()
  @IsInt()
  @Min(1)
  readonly page = 1;

  @ApiPropertyOptional({ default: 20, minimum: 1, maximum: 100 })
  @Type(() => Number)
  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(100)
  readonly limit = 20;
}
