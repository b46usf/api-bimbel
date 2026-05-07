import { IsBoolean, IsDateString, IsInt, IsOptional, IsString, IsUUID } from 'class-validator';
import { Type } from 'class-transformer';

export class UpdateAttemptAnswerDto {
  @IsOptional()
  @IsUUID()
  attemptId?: string;

  @IsOptional()
  @IsUUID()
  questionId?: string;

  @IsOptional()
  @IsUUID()
  chosenChoiceId?: string;

  @IsOptional()
  @IsString()
  textAnswer?: string;

  @IsOptional()
  @Type(() => Boolean)
  @IsBoolean()
  isCorrect?: boolean;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  pointsAwarded?: number;

  @IsOptional()
  @IsDateString()
  answeredAt?: string;

}
