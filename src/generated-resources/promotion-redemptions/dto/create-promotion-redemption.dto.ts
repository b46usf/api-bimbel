import { IsDateString, IsOptional, IsUUID } from 'class-validator';

export class CreatePromotionRedemptionDto {
  @IsUUID()
  promotionId: string;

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
