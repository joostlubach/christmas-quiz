import { Controller, Get, Inject, ParseIntPipe, Param } from '@nestjs/common';
import { GameService } from './game.service';
import { GAME } from './game.tokens';

// /runthrough: the slides on their own, for checking them. No room, nothing stored.
@Controller('runthrough')
export class RunthroughController {
  constructor(@Inject(GAME) private readonly game: GameService) {}

  // `number` counts from 1, like the page's URL.
  @Get(':number')
  slide(@Param('number', ParseIntPipe) number: number) {
    return this.game.slideView(number - 1);
  }
}
