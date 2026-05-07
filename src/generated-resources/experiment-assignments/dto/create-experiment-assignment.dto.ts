import { IsDateString, IsNotEmpty, IsOptional, IsString, IsUUID } from 'class-validator';

export class CreateExperimentAssignmentDto {
  @IsUUID()
  experimentId: string;

  @IsString()
  @IsNotEmpty()
  sessionId: string;

  @IsOptional()
  @IsUUID()
  userId?: string;

  @IsString()
  @IsNotEmpty()
  variant: string;

  @IsOptional()
  @IsDateString()
  assignedAt?: string;

}
