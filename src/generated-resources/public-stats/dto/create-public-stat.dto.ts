import { IsNotEmpty, IsString } from 'class-validator';

export class CreatePublicStatDto {
  @IsString()
  @IsNotEmpty()
  key: string;

  @IsString()
  @IsNotEmpty()
  value: string;

}
