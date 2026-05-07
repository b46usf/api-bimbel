import { IsInt, IsOptional, IsString, IsUUID } from 'class-validator';
import { Type } from 'class-transformer';

export class UpdateSubscriptionItemDto {
  @IsOptional()
  @IsUUID()
  subscriptionId?: string;

  @IsOptional()
  @IsUUID()
  planPriceId?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  quantity?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  seatCount?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  unitPriceCents?: number;

  @IsOptional()
  @IsString()
  currency?: string;

}
