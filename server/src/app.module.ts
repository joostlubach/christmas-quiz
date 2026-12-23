import { Module } from '@nestjs/common';
import { GameModule } from './game/game.module';
import { GroupPhotoModule } from './group-photo/group-photo.module';

@Module({
  imports: [GameModule, GroupPhotoModule],
})
export class AppModule {}
