import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsArray,
  IsBoolean,
  IsInt,
  IsNumber,
  IsOptional,
  IsPositive,
  IsString,
  IsUUID,
  Max,
  MaxLength,
  Min,
  ValidateIf,
  ValidateNested,
} from 'class-validator';

export class PlanCurrencyPriceDto {
  @ApiProperty({ example: 'USD', description: 'ISO 4217 currency code' })
  @IsString()
  @MaxLength(3)
  currency: string;

  @ApiProperty({ example: 19, description: 'Discounted/current price (>= 0)' })
  @IsNumber()
  @Min(0)
  price: number;

  @ApiPropertyOptional({ example: 25, description: 'Regular/original price (>= 0)' })
  @IsOptional()
  @IsNumber()
  @Min(0)
  regularPrice?: number;

  @ApiPropertyOptional({
    example: 24,
    description: 'Accepted for backwards compatibility; always derived server-side.',
  })
  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(100)
  discountPercentage?: number;
}

export class CreatePlanDto {
  @ApiProperty({ example: 'India Access Plan' })
  @IsString()
  @MaxLength(150)
  name: string;

  @ApiPropertyOptional({ example: 'Access to all India vaults' })
  @IsOptional()
  @IsString()
  @MaxLength(1000)
  description?: string;

  @ApiPropertyOptional({
    example: 1499,
    description:
      'Discounted price (>= 0). This is the actual amount charged. Optional when currencyPrices are supplied.',
  })
  @ValidateIf((o) => !o.currencyPrices || o.currencyPrices.length === 0)
  @Min(0)
  price?: number;

  @ApiPropertyOptional({
    example: 1999,
    description:
      'Original/list price (>= 0). Defaults to price when omitted. Never used for payment.',
  })
  @IsOptional()
  @Min(0)
  regularPrice?: number;

  @ApiPropertyOptional({
    example: 25,
    description:
      'Discount percentage. Accepted for backwards compatibility only - it is always recomputed ' +
      'from regularPrice and price, and the submitted value is ignored.',
  })
  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(100)
  discountPercentage?: number;

  @ApiPropertyOptional({ example: 'INR', description: 'ISO 4217 currency code' })
  @ValidateIf((o) => !o.currencyPrices || o.currencyPrices.length === 0)
  @IsString()
  @MaxLength(3)
  currency?: string;

  @ApiPropertyOptional({
    type: [PlanCurrencyPriceDto],
    description: 'Per-currency pricing entries for this plan duration.',
  })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => PlanCurrencyPriceDto)
  currencyPrices?: PlanCurrencyPriceDto[];

  @ApiProperty({ example: 30, description: 'Subscription duration in days (> 0)' })
  @IsInt()
  @IsPositive()
  durationDays: number;

  @ApiPropertyOptional({ example: true, default: true })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;

  @ApiPropertyOptional({ example: '5f8e...', description: 'Vault this plan grants access to' })
  @IsOptional()
  @IsUUID()
  vaultId?: string;
}
