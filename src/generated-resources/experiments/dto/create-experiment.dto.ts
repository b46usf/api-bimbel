import { IsBoolean, IsNotEmpty, IsObject, IsOptional, IsString } from 'class-validator';
import { Type } from 'class-transformer';

export class CreateExperimentDto {
  @IsString()
  @IsNotEmpty()
  key: string;

  @IsOptional()
  @Type(() => Boolean)
  @IsBoolean()
  isActive?: boolean;

  @IsObject()
  variants: Record<string, unknown>;

}
