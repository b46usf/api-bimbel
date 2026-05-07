import { IsInt, IsOptional, IsString, IsUUID } from 'class-validator';
import { Type } from 'class-transformer';

export class CreateSubscriptionDiscountDto {
  @IsUUID()
  subscriptionItemId: string;

  @IsUUID()
  promotionId: string;

  @Type(() => Number)
  @IsInt()
  discountCents: number;

  @IsOptional()
  @IsString()
  currency?: string;

}
