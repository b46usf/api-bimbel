import { IsBoolean, IsObject, IsOptional, IsString } from 'class-validator';
import { Type } from 'class-transformer';

export class UpdateExperimentDto {
  @IsOptional()
  @IsString()
  key?: string;

  @IsOptional()
  @Type(() => Boolean)
  @IsBoolean()
  isActive?: boolean;

  @IsOptional()
  @IsObject()
  variants?: Record<string, unknown>;

}
