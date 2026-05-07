import { IsDateString, IsInt, IsOptional, IsString, IsUUID } from 'class-validator';
import { Type } from 'class-transformer';

export class UpdateAttemptDto {
  @IsOptional()
  @IsUUID()
  studentUserId?: string;

  @IsOptional()
  @IsUUID()
  quizId?: string;

  @IsOptional()
  @IsDateString()
  startedAt?: string;

  @IsOptional()
  @IsDateString()
  finishedAt?: string;

  @IsOptional()
  @IsString()
  status?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  scorePoints?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  scorePercent?: number;

}
