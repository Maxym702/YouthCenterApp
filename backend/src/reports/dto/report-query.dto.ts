import { IsDateString, IsIn, IsOptional } from 'class-validator';

export type ReportFormat = 'json' | 'pdf' | 'xlsx';

export class ReportQueryDto {
  @IsOptional()
  @IsDateString()
  from?: string;

  @IsOptional()
  @IsDateString()
  to?: string;

  @IsOptional()
  @IsIn(['json', 'pdf', 'xlsx'])
  format?: ReportFormat = 'json';
}
