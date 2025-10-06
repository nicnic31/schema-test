import { IsString } from 'class-validator';

export class ValidateSchemaDto {
  @IsString()
  url: string;
}
