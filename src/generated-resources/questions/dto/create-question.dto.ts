import { IsInt, IsNotEmpty, IsOptional, IsString, IsUUID } from 'class-validator';
import { Type } from 'class-transformer';

export class CreateQuestionDto {
  @IsUUID()
  quizId: string;

  @IsString()
  @IsNotEmpty()
  type: string;

  @IsString()
  @IsNotEmpty()
  stem: string;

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

  @Type(() => Number)
  @IsInt()
  position: number;

}
