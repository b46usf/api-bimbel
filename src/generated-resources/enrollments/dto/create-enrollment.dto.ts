import { IsDateString, IsOptional, IsString, IsUUID } from 'class-validator';

export class CreateEnrollmentDto {
  @IsUUID()
  cohortId: string;

  @IsUUID()
  studentUserId: string;

  @IsOptional()
  @IsString()
  status?: string;

  @IsOptional()
  @IsDateString()
  joinedAt?: string;

}
