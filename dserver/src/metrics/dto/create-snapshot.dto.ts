import {
  IsUUID, IsNumber, IsString, IsOptional,
  IsIn, MaxLength, Min,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';

export class CreateSnapshotDto {
  @ApiProperty()
  @IsUUID()
  categoryId!: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsUUID()
  kpiId?: string;

  @ApiProperty()
  @IsNumber()
  @Min(0)
  value!: number;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsNumber()
  @Min(0)
  target?: number;

  @ApiProperty({ example: '2026-Q2' })
  @IsString()
  @MaxLength(20)
  period!: string;

  @ApiProperty({ enum: ['daily', 'weekly', 'monthly', 'quarterly'] })
  @IsIn(['daily', 'weekly', 'monthly', 'quarterly'])
  periodType!: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  notes?: string;
}

export class MetricQueryDto {
  @IsOptional()
  @IsIn(['daily', 'weekly', 'monthly', 'quarterly'])
  periodType?: string;

  @IsOptional()
  @IsString()
  from?: string;

  @IsOptional()
  @IsString()
  to?: string;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(1)
  limit?: number;
}