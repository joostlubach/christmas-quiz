import { Delete, Get, Inject, Param, ParseIntPipe, Post, Query } from '@nestjs/common';
import { RoomStatus } from './types';
import { GameService } from './game.service';

// The big screen's routes. The controller extending this sets the path.
export function HostRoutes(gameToken: symbol) {
  class Routes {
    constructor(@Inject(gameToken) readonly game: GameService) {}

    @Get('host')
    getHostView(@Query('token') token: string) {
      return this.game.getHostView(token);
    }

    @Get('answer')
    getPlayerAnswer(@Query('token') token: string, @Query('playerId') playerId: string) {
      return this.game.getPlayerAnswer(token, playerId);
    }

    @Get('deck')
    getDeck(@Query('token') token: string) {
      return this.game.getDeck(token);
    }

    @Post('npcs')
    addNpc(@Query('token') token: string) {
      return this.game.addNpc(token);
    }

    @Delete('npcs/:playerId')
    removeNpc(@Query('token') token: string, @Param('playerId') playerId: string) {
      return this.game.removeNpc(token, playerId);
    }

    @Post('start')
    start(@Query('token') token: string) {
      return this.game.startGame(token);
    }

    @Post('advance')
    advance(@Query('token') token: string, @Query('from') from?: RoomStatus) {
      return this.game.advance(token, from);
    }

    @Post('goto')
    goTo(@Query('token') token: string, @Query('index', ParseIntPipe) index: number) {
      return this.game.goTo(token, index);
    }

    @Post('step')
    step(@Query('token') token: string, @Query('by', ParseIntPipe) by: number) {
      return this.game.step(token, by < 0 ? -1 : 1);
    }

    @Post('resume')
    resume(@Query('token') token: string) {
      return this.game.resume(token);
    }

    @Post('finish')
    finish(@Query('token') token: string) {
      return this.game.finish(token);
    }
  }
  return Routes;
}
