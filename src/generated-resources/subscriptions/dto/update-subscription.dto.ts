import { IsDateString, IsOptional, IsString, IsUUID } from 'class-validator';

export class UpdateSubscriptionDto {
  @IsOptional()
  @IsUUID()
  userId?: string;

  @IsOptional()
  @IsString()
  status?: string;

  @IsOptional()
  @IsDateString()
  startsAt?: string;

  @IsOptional()
  @IsDateString()
  endsAt?: string;

  @IsOptional()
  @IsUUID()
  branchId?: string;

}
