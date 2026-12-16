import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import {
  IsArray,
  IsBoolean,
  IsDateString,
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  IsUUID,
  Matches,
  Max,
  MaxLength,
  Min,
  ValidateIf,
  ValidateNested,
} from 'class-validator';
import { OfferPricingMode, OfferType } from '@prisma/client';
import { normalizeOfferCode, OFFER_CODE_REGEX } from '../../../subscriptions/bundle-offer.util';

export class OfferCurrencyPriceDto {
  @ApiProperty({ example: 'USD', description: 'ISO 4217 currency code' })
  @Transform(({ value }) => (typeof value === 'string' ? value.trim().toUpperCase() : value))
  @IsString()
  @Matches(/^[A-Z]{3}$/, { message: 'Currency must be a 3-letter ISO code (e.g. INR)' })
  currency: string;

  @ApiPropertyOptional({ example: 59, nullable: true })
  @IsOptional()
  @ValidateIf((_, value) => value !== null && value !== undefined && value !== '')
  @IsNumber()
  @Min(1)
  bundlePrice?: number | null;

  @ApiPropertyOptional({ example: 15, nullable: true })
  @IsOptional()
  @ValidateIf((_, value) => value !== null && value !== undefined && value !== '')
  @IsNumber()
  @Min(0.01)
  discountValue?: number | null;
}

export class CreateOfferDto {
  @ApiProperty({ example: 'Executive + Global Access Duo' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(120)
  title: string;

  @ApiPropertyOptional({ example: 'DUO-4599', nullable: true })
  @IsOptional()
  @Transform(({ value }) => normalizeOfferCode(value))
  @ValidateIf((_, value) => value !== null && value !== undefined)
  @IsString()
  @Matches(OFFER_CODE_REGEX, {
    message:
      'Offer code must be 3-40 characters using only letters, numbers, dashes or underscores',
  })
  code?: string | null;

  @ApiPropertyOptional({ example: 'Unlock both vaults simultaneously at one bundle price.' })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  subtitle?: string | null;

  @ApiPropertyOptional({ example: 'Most Popular' })
  @IsOptional()
  @IsString()
  @MaxLength(60)
  badgeText?: string | null;

  @ApiProperty({ enum: OfferType, example: OfferType.FIXED_BUNDLE })
  @IsEnum(OfferType)
  type: OfferType;

  @ApiProperty({ enum: OfferPricingMode, example: OfferPricingMode.FIXED_PRICE })
  @IsEnum(OfferPricingMode)
  pricingMode: OfferPricingMode;

  @ApiPropertyOptional({ example: 4599, nullable: true })
  @IsOptional()
  @ValidateIf((_, value) => value !== null && value !== undefined && value !== '')
  @IsNumber()
  @Min(1)
  bundlePrice?: number | null;

  @ApiPropertyOptional({ example: 15, nullable: true })
  @IsOptional()
  @ValidateIf((_, value) => value !== null && value !== undefined && value !== '')
  @IsNumber()
  @Min(0.01)
  discountValue?: number | null;

  @ApiPropertyOptional({ example: 'INR', default: 'INR' })
  @IsOptional()
  @Transform(({ value }) => (typeof value === 'string' ? value.trim().toUpperCase() : value))
  @IsString()
  @Matches(/^[A-Z]{3}$/, { message: 'Currency must be a 3-letter ISO code (e.g. INR)' })
  currency?: string;

  @ApiPropertyOptional({
    type: [OfferCurrencyPriceDto],
    description: 'Per-currency pricing entries applied for this bundle offer.',
  })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => OfferCurrencyPriceDto)
  currencyPrices?: OfferCurrencyPriceDto[];

  @ApiPropertyOptional({ example: 30, default: 30 })
  @IsInt()
  @Min(1)
  @Max(3650)
  durationDays: number;

  @ApiPropertyOptional({ example: 2, default: 2 })
  @IsOptional()
  @IsInt()
  @Min(1)
  minVaults?: number;

  @ApiPropertyOptional({ example: 2, nullable: true })
  @IsOptional()
  @ValidateIf((_, value) => value !== null && value !== undefined && value !== '')
  @IsInt()
  @Min(1)
  maxVaults?: number | null;

  @ApiProperty({ type: [String] })
  @IsArray()
  @IsUUID('4', { each: true, message: 'Each selected vault must be a valid UUID' })
  vaultIds: string[];

  @ApiPropertyOptional({ nullable: true })
  @IsOptional()
  @Transform(({ value }) => (typeof value === 'string' && value.trim() === '' ? null : value))
  @ValidateIf((_, value) => value !== null && value !== undefined)
  @IsDateString()
  validFrom?: string | null;

  @ApiPropertyOptional({ nullable: true })
  @IsOptional()
  @Transform(({ value }) => (typeof value === 'string' && value.trim() === '' ? null : value))
  @ValidateIf((_, value) => value !== null && value !== undefined)
  @IsDateString()
  validUntil?: string | null;

  @ApiPropertyOptional({ example: 250, nullable: true })
  @IsOptional()
  @ValidateIf((_, value) => value !== null && value !== undefined && value !== '')
  @IsInt()
  @Min(1)
  usageLimit?: number | null;

  @ApiPropertyOptional({ example: 1, default: 1 })
  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(1000000)
  perUserUsageLimit?: number;

  @ApiPropertyOptional({ default: false })
  @IsOptional()
  @IsBoolean()
  allowCouponStacking?: boolean;

  @ApiPropertyOptional({ default: false })
  @IsOptional()
  @IsBoolean()
  isFeatured?: boolean;

  @ApiPropertyOptional({ default: true })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}
