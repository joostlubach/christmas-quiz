import { Module } from '@nestjs/common';
import { StorageModule } from '../storage/storage.module';
import { ROOM_STORE, RUNTHROUGH_STORE, RoomStore } from '../storage/store.interface';
import { GameController } from './game.controller';
import { GameService } from './game.service';
import { GAME, RUNTHROUGH_GAME } from './game.tokens';
import { QuestionsController } from './questions.controller';
import { AvatarsController } from './avatars.controller';
import { RunthroughController } from './runthrough.controller';

@Module({
  imports: [StorageModule],
  controllers: [GameController, RunthroughController, QuestionsController, AvatarsController],
  providers: [
    { provide: GAME, useFactory: (store: RoomStore) => new GameService(store), inject: [ROOM_STORE] },
    { provide: RUNTHROUGH_GAME, useFactory: (store: RoomStore) => new GameService(store), inject: [RUNTHROUGH_STORE] },
  ],
})
export class GameModule {}
