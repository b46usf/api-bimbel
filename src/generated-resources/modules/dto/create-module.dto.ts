import { IsInt, IsNotEmpty, IsOptional, IsString, IsUUID } from 'class-validator';
import { Type } from 'class-transformer';

export class CreateModuleDto {
  @IsUUID()
  courseId: string;

  @Type(() => Number)
  @IsInt()
  moduleIndex: number;

  @IsString()
  @IsNotEmpty()
  title: string;

  @IsOptional()
  @IsString()
  description?: string;

}
