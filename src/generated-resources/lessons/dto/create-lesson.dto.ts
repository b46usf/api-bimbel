import { IsInt, IsNotEmpty, IsObject, IsOptional, IsString, IsUUID } from 'class-validator';
import { Type } from 'class-transformer';

export class CreateLessonDto {
  @IsUUID()
  moduleId: string;

  @Type(() => Number)
  @IsInt()
  lessonIndex: number;

  @IsString()
  @IsNotEmpty()
  title: string;

  @IsString()
  @IsNotEmpty()
  contentType: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  durationMinutes?: number;

  @IsOptional()
  @IsObject()
  contentRef?: Record<string, unknown>;

}
