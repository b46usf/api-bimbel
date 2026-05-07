import { IsDateString, IsInt, IsOptional, IsString, IsUUID } from 'class-validator';
import { Type } from 'class-transformer';

export class CreateAttemptDto {
  @IsUUID()
  studentUserId: string;

  @IsUUID()
  quizId: string;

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
