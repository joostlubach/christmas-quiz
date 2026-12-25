import { IsArray, IsInt, IsOptional, IsString, Min, ValidateIf } from 'class-validator';

export class AnswerDto {
  @IsString()
  playerId!: string;

  @IsString()
  playerToken!: string;

  // Option index for multiple_choice, the number for number_guess.
  @ValidateIf((a) => a.multiSelect === undefined)
  @IsInt()
  @Min(0)
  value?: number;

  // A list of indexes, for every other type.
  @IsOptional()
  @IsArray()
  @IsInt({ each: true })
  multiSelect?: number[];
}
