import { IsInt, IsOptional, IsString, IsUUID } from 'class-validator';
import { Type } from 'class-transformer';

export class CreateSubscriptionItemAddonDto {
  @IsUUID()
  subscriptionItemId: string;

  @IsUUID()
  addonPriceId: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  quantity?: number;

  @Type(() => Number)
  @IsInt()
  unitPriceCents: number;

  @IsOptional()
  @IsString()
  currency?: string;

}
