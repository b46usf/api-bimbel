import { IsNotEmpty, IsNumber, IsString } from 'class-validator';

export class CreateCourseDto {
  @IsNumber()
  subjectId: number;

  @IsNumber()
  gradeId: number;

  @IsNotEmpty()
  @IsString()
  title: string;

  @IsNumber()
  version: number;
}
