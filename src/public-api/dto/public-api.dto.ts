import { Transform, Type } from 'class-transformer';
import {
  IsArray,
  IsBoolean,
  IsDateString,
  IsIn,
  IsInt,
  IsNotEmpty,
  IsObject,
  IsOptional,
  IsString,
  IsUUID,
  Max,
  Min,
  ValidateNested,
} from 'class-validator';

export const LEVEL_OPTIONS = ['SD', 'SMP', 'SMA'] as const;
export const DELIVERY_MODE_OPTIONS = ['ONLINE', 'OFFLINE', 'HYBRID'] as const;
export const BILLING_PERIOD_OPTIONS = [1, 3, 12] as const;
export const COHORT_STATUS_OPTIONS = ['planned', 'active', 'ended', 'canceled'] as const;

function toBoolean(value: unknown) {
  if (value === true || value === 'true') return true;
  if (value === false || value === 'false') return false;
  return value;
}

export class PlansQueryDto {
  @IsOptional()
  @IsIn(LEVEL_OPTIONS)
  level?: string;

  @IsOptional()
  @IsIn(DELIVERY_MODE_OPTIONS)
  delivery_mode?: string;

  @IsOptional()
  @IsString()
  branch_code?: string;

  @IsOptional()
  @IsString()
  currency?: string;

  @IsOptional()
  @Type(() => Number)
  @IsIn(BILLING_PERIOD_OPTIONS)
  billing_period_months?: number;

  @IsOptional()
  @Transform(({ value }) => toBoolean(value))
  @IsBoolean()
  include_prices?: boolean;
}

export class PlanPricesQueryDto {
  @IsOptional()
  @IsIn(DELIVERY_MODE_OPTIONS)
  delivery_mode?: string;

  @IsOptional()
  @IsString()
  branch_code?: string;

  @IsOptional()
  @IsString()
  currency?: string;

  @IsOptional()
  @Type(() => Number)
  @IsIn(BILLING_PERIOD_OPTIONS)
  billing_period_months?: number;

  @IsOptional()
  @IsDateString()
  on_date?: string;
}

export class LandingQueryDto extends PlansQueryDto {
  @IsOptional()
  @IsUUID()
  user_id?: string;

  @IsOptional()
  @IsString()
  session_id?: string;
}

export class CohortsQueryDto {
  @IsOptional()
  @IsString()
  branch_code?: string;

  @IsOptional()
  @IsIn(DELIVERY_MODE_OPTIONS)
  delivery_mode?: string;

  @IsOptional()
  @IsIn(COHORT_STATUS_OPTIONS)
  status?: string;

  @IsOptional()
  @IsDateString()
  starts_from?: string;

  @IsOptional()
  @IsDateString()
  starts_to?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  limit?: number;
}

export class TestimonialsQueryDto {
  @IsOptional()
  @IsIn(LEVEL_OPTIONS)
  level?: string;

  @IsOptional()
  @IsIn(DELIVERY_MODE_OPTIONS)
  delivery_mode?: string;

  @IsOptional()
  @IsString()
  subject_code?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  limit?: number;
}

export class FaqQueryDto {
  @IsOptional()
  @IsIn(LEVEL_OPTIONS)
  level?: string;

  @IsOptional()
  @IsIn(DELIVERY_MODE_OPTIONS)
  delivery_mode?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  limit?: number;
}

export class LandingContentQueryDto {
  @IsOptional()
  @IsString()
  key?: string;
}

export class ExperimentsQueryDto {
  @IsOptional()
  @IsString()
  session_id?: string;

  @IsOptional()
  @IsUUID()
  user_id?: string;
}

export class CheckoutQuoteAddonDto {
  @IsString()
  @IsNotEmpty()
  addon_code: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  quantity?: number;
}

export class CheckoutQuoteDto {
  @IsString()
  @IsNotEmpty()
  plan_code: string;

  @IsIn(DELIVERY_MODE_OPTIONS)
  delivery_mode: string;

  @Type(() => Number)
  @IsIn(BILLING_PERIOD_OPTIONS)
  billing_period_months: number;

  @IsOptional()
  @IsString()
  branch_code?: string;

  @IsOptional()
  @IsString()
  currency?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  seats?: number;

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CheckoutQuoteAddonDto)
  addons?: CheckoutQuoteAddonDto[];

  @IsOptional()
  @IsString()
  promotion_code?: string;

  @IsOptional()
  @IsIn(LEVEL_OPTIONS)
  level?: string;

  @IsOptional()
  @IsUUID()
  user_id?: string;
}

export class CheckoutPersonDto {
  @IsOptional()
  @IsString()
  email?: string;

  @IsOptional()
  @IsString()
  phone?: string;

  @IsOptional()
  @IsString()
  password?: string;
}

export class CheckoutConfirmDto extends CheckoutQuoteDto {
  @IsObject()
  @ValidateNested()
  @Type(() => CheckoutPersonDto)
  customer: CheckoutPersonDto;

  @IsOptional()
  @IsObject()
  @ValidateNested()
  @Type(() => CheckoutPersonDto)
  student?: CheckoutPersonDto;

  @IsOptional()
  @IsString()
  session_id?: string;

  @IsOptional()
  @IsUUID()
  cohort_id?: string;
}

export class ValidatePromotionDto {
  @IsString()
  @IsNotEmpty()
  code: string;

  @IsOptional()
  @IsString()
  plan_code?: string;

  @IsOptional()
  @IsIn(LEVEL_OPTIONS)
  level?: string;

  @IsOptional()
  @IsIn(DELIVERY_MODE_OPTIONS)
  delivery_mode?: string;

  @IsOptional()
  @Type(() => Number)
  @IsIn(BILLING_PERIOD_OPTIONS)
  billing_period_months?: number;

  @IsOptional()
  @IsString()
  branch_code?: string;

  @IsOptional()
  @IsString()
  currency?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  subtotal_cents?: number;

  @IsOptional()
  @IsUUID()
  user_id?: string;
}

export class CreatePublicEventDto {
  @IsString()
  @IsNotEmpty()
  session_id: string;

  @IsOptional()
  @IsUUID()
  user_id?: string;

  @IsString()
  @IsNotEmpty()
  event: string;

  @IsOptional()
  @IsObject()
  props?: Record<string, unknown>;

  @IsOptional()
  @IsDateString()
  occurred_at?: string;
}
