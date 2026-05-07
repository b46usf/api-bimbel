import { IsDateString, IsOptional, IsString, IsUUID } from 'class-validator';

export class UpdateExperimentAssignmentDto {
  @IsOptional()
  @IsUUID()
  experimentId?: string;

  @IsOptional()
  @IsString()
  sessionId?: string;

  @IsOptional()
  @IsUUID()
  userId?: string;

  @IsOptional()
  @IsString()
  variant?: string;

  @IsOptional()
  @IsDateString()
  assignedAt?: string;

}
