import { IsString } from 'class-validator';

export class ClaimHostDto {
  @IsString()
  password!: string;
}
