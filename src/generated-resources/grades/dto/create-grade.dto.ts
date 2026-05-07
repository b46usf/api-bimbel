import { IsInt, IsNotEmpty, IsString } from 'class-validator';
import { Type } from 'class-transformer';

export class CreateGradeDto {
  @IsString()
  @IsNotEmpty()
  level: string;

  @Type(() => Number)
  @IsInt()
  number: number;

}
