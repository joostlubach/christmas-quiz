import { Controller, Post } from '@nestjs/common';
import { HostRoutes } from './host-routes';
import { RUNTHROUGH_GAME } from './game.tokens';

// The runthrough room, for rehearsing on /runthrough: NPCs play every
// avatar, and nobody joins. Kept apart from the real room, so a rehearsal
// never wipes the real game.
@Controller('runthrough')
export class RunthroughController extends HostRoutes(RUNTHROUGH_GAME) {
  @Post()
  createRoom() {
    return this.game.createRoom(true);
  }
}
