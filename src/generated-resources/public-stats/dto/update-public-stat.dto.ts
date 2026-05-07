import { IsOptional, IsString } from 'class-validator';

export class UpdatePublicStatDto {
  @IsOptional()
  @IsString()
  value?: string;

}
