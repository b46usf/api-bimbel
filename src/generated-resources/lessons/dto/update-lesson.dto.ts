import { IsInt, IsObject, IsOptional, IsString, IsUUID } from 'class-validator';
import { Type } from 'class-transformer';

export class UpdateLessonDto {
  @IsOptional()
  @IsUUID()
  moduleId?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  lessonIndex?: number;

  @IsOptional()
  @IsString()
  title?: string;

  @IsOptional()
  @IsString()
  contentType?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  durationMinutes?: number;

  @IsOptional()
  @IsObject()
  contentRef?: Record<string, unknown>;

}
