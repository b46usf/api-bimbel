import { IsInt, IsOptional, IsString, IsUUID } from 'class-validator';
import { Type } from 'class-transformer';

export class UpdateQuestionDto {
  @IsOptional()
  @IsUUID()
  quizId?: string;

  @IsOptional()
  @IsString()
  type?: string;

  @IsOptional()
  @IsString()
  stem?: string;

  @IsOptional()
  @IsString()
  explanation?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  difficulty?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  points?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  position?: number;

}
