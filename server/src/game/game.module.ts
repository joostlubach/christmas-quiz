import { Module } from '@nestjs/common';
import { StorageModule } from '../storage/storage.module';
import { ROOM_STORE, RoomStore } from '../storage/store.interface';
import { GameController } from './game.controller';
import { GameService } from './game.service';
import { EXTRA_PLAYERS, newExtraPlayersStore } from './extra-players.store';
import { GAME } from './game.tokens';
import { QuestionsController } from './questions.controller';
import { AvatarsController } from './avatars.controller';
import { RunthroughController } from './runthrough.controller';

@Module({
  imports: [StorageModule],
  controllers: [GameController, RunthroughController, QuestionsController, AvatarsController],
  providers: [
    { provide: GAME, useFactory: (store: RoomStore) => new GameService(store), inject: [ROOM_STORE] },
    { provide: EXTRA_PLAYERS, useFactory: newExtraPlayersStore },
  ],
})
export class GameModule {}
