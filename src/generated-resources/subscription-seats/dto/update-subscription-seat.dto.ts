import { IsInt, IsOptional, IsUUID } from 'class-validator';
import { Type } from 'class-transformer';

export class UpdateSubscriptionSeatDto {
  @IsOptional()
  @IsUUID()
  subscriptionItemId?: string;

  @IsOptional()
  @IsUUID()
  studentUserId?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  seatNo?: number;

}
