import { IsInt, IsOptional, IsString, IsUUID } from 'class-validator';
import { Type } from 'class-transformer';

export class CreateSubscriptionItemDto {
  @IsUUID()
  subscriptionId: string;

  @IsUUID()
  planPriceId: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  quantity?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  seatCount?: number;

  @Type(() => Number)
  @IsInt()
  unitPriceCents: number;

  @IsOptional()
  @IsString()
  currency?: string;

}
