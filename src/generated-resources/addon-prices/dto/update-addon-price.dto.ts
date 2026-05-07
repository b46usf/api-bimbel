import { IsBoolean, IsDateString, IsInt, IsOptional, IsString, IsUUID } from 'class-validator';
import { Type } from 'class-transformer';

export class UpdateAddonPriceDto {
  @IsOptional()
  @IsUUID()
  addonId?: string;

  @IsOptional()
  @IsUUID()
  branchId?: string;

  @IsOptional()
  @IsString()
  deliveryMode?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  billingPeriodMonths?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  priceCents?: number;

  @IsOptional()
  @IsString()
  currency?: string;

  @IsOptional()
  @Type(() => Boolean)
  @IsBoolean()
  isOneTime?: boolean;

  @IsOptional()
  @Type(() => Boolean)
  @IsBoolean()
  isActive?: boolean;

  @IsOptional()
  @IsDateString()
  effectiveFrom?: string;

  @IsOptional()
  @IsDateString()
  effectiveTo?: string;

}
