import { Body, Get, Inject, ParseIntPipe, Post, Query } from '@nestjs/common';
import { RoomStatus } from './types';
import { GameService } from './game.service';
import { GradeDto } from './dto/grade.dto';
import { RuleDto } from './dto/rule.dto';

// The big screen's routes, shared by the real room and the runthrough room.
// The controller extending this sets the path.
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

    @Post('grade')
    grade(@Query('token') token: string, @Body() dto: GradeDto) {
      return this.game.grade(token, dto.correctAnswer);
    }

    @Post('rule')
    rule(@Query('token') token: string, @Body() dto: RuleDto) {
      return this.game.rule(token, dto.pick);
    }

    @Post('resume')
    resume(@Query('token') token: string) {
      return this.game.resume(token);
    }

    @Post('finish')
    finish(@Query('token') token: string, @Query('results') results?: string) {
      return this.game.finish(token, results === '1');
    }
  }
  return Routes;
}
