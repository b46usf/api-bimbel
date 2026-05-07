import { IsDateString, IsObject, IsOptional, IsString, IsUUID } from 'class-validator';

export class UpdateLandingEventDto {
  @IsOptional()
  @IsString()
  sessionId?: string;

  @IsOptional()
  @IsUUID()
  userId?: string;

  @IsOptional()
  @IsString()
  event?: string;

  @IsOptional()
  @IsObject()
  props?: Record<string, unknown>;

  @IsOptional()
  @IsDateString()
  occurredAt?: string;

}
