import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsArray,
  IsBoolean,
  IsInt,
  IsNumber,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
  ValidateIf,
  ValidateNested,
} from 'class-validator';

export class RvaPlanCurrencyPriceDto {
  @ApiProperty({ example: 'USD', description: 'ISO 4217 currency code' })
  @IsString()
  @MaxLength(3)
  currency: string;

  @ApiProperty({ example: 49, description: 'Discounted/current price (>= 0)' })
  @IsNumber()
  @Min(0)
  price: number;

  @ApiPropertyOptional({ example: 69, description: 'Regular/original price (>= 0)' })
  @IsOptional()
  @IsNumber()
  @Min(0)
  regularPrice?: number;

  @ApiPropertyOptional({
    example: 29,
    description: 'Accepted for backwards compatibility; always derived server-side.',
  })
  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(100)
  discountPercentage?: number;
}

export class CreateRvaPlanDto {
  @ApiProperty({ example: 'Recruitment Vendor Access · 3 Months' })
  @IsString()
  @MaxLength(200)
  name: string;

  @ApiPropertyOptional({ example: 'Full RVA vault access for 3 months.' })
  @IsOptional()
  @IsString()
  @MaxLength(1000)
  description?: string;

  @ApiPropertyOptional({
    example: 4999,
    description:
      'Actual amount charged (discounted price). Optional when currencyPrices are supplied.',
  })
  @ValidateIf((o) => !o.currencyPrices || o.currencyPrices.length === 0)
  @IsNumber()
  @Min(0)
  price?: number;

  @ApiPropertyOptional({ example: 5999, description: 'Original/list price (display only)' })
  @IsOptional()
  @IsNumber()
  @Min(0)
  regularPrice?: number;

  @ApiPropertyOptional({ example: 17, description: 'Displayed discount % (0..100)' })
  @IsOptional()
  @IsInt()
  @Min(0)
  discountPercentage?: number;

  @ApiPropertyOptional({ example: 'INR', default: 'INR' })
  @ValidateIf((o) => !o.currencyPrices || o.currencyPrices.length === 0)
  @IsOptional()
  @IsString()
  @MaxLength(10)
  currency?: string;

  @ApiPropertyOptional({
    type: [RvaPlanCurrencyPriceDto],
    description: 'Per-currency pricing entries for this RVA plan duration.',
  })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => RvaPlanCurrencyPriceDto)
  currencyPrices?: RvaPlanCurrencyPriceDto[];

  @ApiProperty({ example: 90, description: 'Plan validity in days' })
  @IsInt()
  @Min(1)
  durationDays: number;

  @ApiPropertyOptional({ default: true })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;

  @ApiPropertyOptional({ example: 0 })
  @IsOptional()
  @IsInt()
  sortOrder?: number;
}
