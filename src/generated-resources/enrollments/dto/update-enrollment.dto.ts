import { IsDateString, IsOptional, IsString, IsUUID } from 'class-validator';

export class UpdateEnrollmentDto {
  @IsOptional()
  @IsUUID()
  cohortId?: string;

  @IsOptional()
  @IsUUID()
  studentUserId?: string;

  @IsOptional()
  @IsString()
  status?: string;

  @IsOptional()
  @IsDateString()
  joinedAt?: string;

}
