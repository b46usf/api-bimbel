import { IsInt, IsOptional, IsString, IsUUID } from 'class-validator';
import { Type } from 'class-transformer';

export class UpdatePromotionRuleDto {
  @IsOptional()
  @IsUUID()
  promotionId?: string;

  @IsOptional()
  @IsString()
  ruleType?: string;

  @IsOptional()
  @IsUUID()
  planId?: string;

  @IsOptional()
  @IsUUID()
  branchId?: string;

  @IsOptional()
  @IsString()
  level?: string;

  @IsOptional()
  @IsString()
  deliveryMode?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  minMonths?: number;

}
