import { IsDateString, IsOptional, IsUUID } from 'class-validator';

export class UpdatePromotionRedemptionDto {
  @IsOptional()
  @IsUUID()
  promotionId?: string;

  @IsOptional()
  @IsUUID()
  userId?: string;

  @IsOptional()
  @IsUUID()
  subscriptionId?: string;

  @IsOptional()
  @IsDateString()
  redeemedAt?: string;

}
