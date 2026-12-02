import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsArray, IsInt, IsOptional, IsUUID, Max, Min } from 'class-validator';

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
    description: 'Requested access duration in days (e.g. 30, 90, 180). Defaults to offer duration.',
  })
  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(3650)
  durationDays?: number;
}
