import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsArray, IsInt, IsOptional, IsString, IsUUID, Matches, Max, Min } from 'class-validator';

export class PurchaseBundleDto {
  @ApiProperty({ example: '5f8e...', description: 'Bundle offer ID to purchase' })
  @IsUUID('4')
  offerId: string;

  @ApiPropertyOptional({
    type: [String],
    description:
      'Selected vault IDs (required for PICK_N_BUNDLE; optional or ignored/validated for FIXED_BUNDLE)',
  })
  @IsOptional()
  @IsArray()
  @IsUUID('4', { each: true })
  selectedVaultIds?: string[];

  @ApiPropertyOptional({
    example: 30,
    description:
      'Requested access duration in days (e.g. 30, 90, 180, 365). Defaults to offer duration.',
  })
  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(3650)
  durationDays?: number;

  @ApiPropertyOptional({
    example: 'USD',
    description: 'Requested display/checkout currency resolved against offer currencyPrices.',
  })
  @IsOptional()
  @Transform(({ value }) => (typeof value === 'string' ? value.trim().toUpperCase() : value))
  @IsString()
  @Matches(/^[A-Z]{3}$/, { message: 'Currency must be a 3-letter ISO code (e.g. USD)' })
  currency?: string;
}
