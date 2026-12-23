import { Body, Controller, ForbiddenException, Get, Post, Query, Req } from '@nestjs/common';
import { Request } from 'express';
import { isLocalHost } from './local-host';
import { HostRoutes } from './host-routes';
import { GAME } from './game.tokens';
import { JoinRoomDto } from './dto/join-room.dto';
import { AnswerDto } from './dto/answer.dto';
import { ReactDto } from './dto/react.dto';

// There's only one real room -- a single party, played once -- so none of
// these routes take a room identifier.
@Controller('room')
export class GameController extends HostRoutes(GAME) {
  @Post()
  createRoom(@Query('runthrough') runthrough?: string) {
    return this.game.createRoom(runthrough === '1');
  }

  // Lets a bare /play on localhost join the current room without scanning
  // the QR code. Deployed, the Host header is never a local address.
  @Get('join-code')
  getJoinCode(@Req() req: Request) {
    if (!isLocalHost(req.hostname)) throw new ForbiddenException();
    return this.game.getJoinCode();
  }

  @Post('join')
  join(@Body() dto: JoinRoomDto) {
    return this.game.joinRoom(dto.joinCode, dto.name, dto.avatar);
  }

  @Get('state')
  getPlayerView(@Query('playerId') playerId: string, @Query('token') token: string) {
    return this.game.getPlayerView(playerId, token);
  }

  @Post('react')
  react(@Body() dto: ReactDto) {
    return this.game.react(dto.playerId, dto.playerToken, dto.kind);
  }

  @Post('answer')
  answer(@Body() dto: AnswerDto) {
    return this.game.submitAnswer(
      dto.playerId,
      dto.playerToken,
      dto.order ?? dto.placements ?? dto.line ?? dto.multiSelect ?? dto.strokes ?? dto.text ?? dto.texts ?? dto.pin ?? dto.floors ?? dto.value!,
    );
  }
}
