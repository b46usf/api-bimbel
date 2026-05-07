import { IsInt, IsOptional, IsString, IsUUID } from 'class-validator';
import { Type } from 'class-transformer';

export class UpdateSubscriptionItemAddonDto {
  @IsOptional()
  @IsUUID()
  subscriptionItemId?: string;

  @IsOptional()
  @IsUUID()
  addonPriceId?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  quantity?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  unitPriceCents?: number;

  @IsOptional()
  @IsString()
  currency?: string;

}
