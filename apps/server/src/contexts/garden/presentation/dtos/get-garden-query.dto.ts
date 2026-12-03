import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsDateString, IsOptional, Matches } from 'class-validator';

export class GetGardenQueryDto {
  @ApiPropertyOptional({
    example: '2026-11-16',
    description:
      'Tua khu vườn về cuối ngày lịch YYYY-MM-DD theo múi giờ tài khoản',
  })
  @IsOptional()
  @Matches(/^\d{4}-\d{2}-\d{2}$/)
  @IsDateString({ strict: true })
  readonly at?: string;
}
