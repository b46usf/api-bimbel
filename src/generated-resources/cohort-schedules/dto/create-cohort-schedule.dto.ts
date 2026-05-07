import { IsDateString, IsInt, IsOptional, IsString, IsUUID } from 'class-validator';
import { Type } from 'class-transformer';

export class CreateCohortScheduleDto {
  @IsUUID()
  cohortId: string;

  @IsUUID()
  lessonId: string;

  @IsDateString()
  scheduledAt: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  meetingNo?: number;

  @IsOptional()
  @IsString()
  status?: string;

}
