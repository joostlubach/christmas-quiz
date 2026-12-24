import { BadRequestException, Body, Controller, Get, Inject, Post, Query } from '@nestjs/common';
import { AVATAR_KEYS } from './avatars';
import { EXTRA_PLAYERS, ExtraPlayersStore } from './extra-players.store';
import { HostRoutes } from './host-routes';
import { GAME } from './game.tokens';
import { ClaimHostDto } from './dto/claim-host.dto';
import { JoinRoomDto } from './dto/join-room.dto';
import { AnswerDto } from './dto/answer.dto';
import { ReactDto } from './dto/react.dto';

// There's only one real room -- a single party, played once -- so none of
// these routes take a room identifier.
@Controller('room')
export class GameController extends HostRoutes(GAME) {
  @Inject(EXTRA_PLAYERS) private readonly extras!: ExtraPlayersStore;

  @Post()
  createRoom(@Query('token') token: string, @Query('runthrough') runthrough?: string) {
    return this.game.replaceRoom(token, runthrough === '1');
  }

  @Post('claim')
  claimHost(@Body() dto: ClaimHostDto) {
    return this.game.claimHost(dto.password);
  }

  @Post('join')
  async join(@Body() dto: JoinRoomDto) {
    const known = AVATAR_KEYS.includes(dto.avatar) || (await this.extras.list()).some(({ key }) => key === dto.avatar);
    if (!known) throw new BadRequestException('Pick someone from the list');
    return this.game.joinRoom(dto.name, dto.avatar);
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
