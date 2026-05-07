import { IsInt, IsOptional, IsString, IsUUID } from 'class-validator';
import { Type } from 'class-transformer';

export class UpdateSubscriptionDiscountDto {
  @IsOptional()
  @IsUUID()
  subscriptionItemId?: string;

  @IsOptional()
  @IsUUID()
  promotionId?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  discountCents?: number;

  @IsOptional()
  @IsString()
  currency?: string;

}
