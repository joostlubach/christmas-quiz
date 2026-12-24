import { IsString, Length } from 'class-validator';

export class JoinRoomDto {
  @IsString()
  @Length(1, 24)
  name!: string;

  // Checked against the list in GameController.
  @IsString()
  avatar!: string;
}
