import { IsInt, IsOptional, IsUUID } from 'class-validator';
import { Type } from 'class-transformer';

export class CreateSubscriptionSeatDto {
  @IsUUID()
  subscriptionItemId: string;

  @IsOptional()
  @IsUUID()
  studentUserId?: string;

  @Type(() => Number)
  @IsInt()
  seatNo: number;

}
