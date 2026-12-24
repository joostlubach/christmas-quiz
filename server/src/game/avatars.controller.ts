import {
  BadRequestException,
  Controller,
  Delete,
  Get,
  Inject,
  NotFoundException,
  Param,
  Post,
  Query,
  Req,
  Res,
} from '@nestjs/common';
import { Request, Response } from 'express';
import { AVATAR_KEYS, AvatarView, avatarName } from './avatars';
import { EXTRA_PLAYERS, EXTRA_PREFIX, ExtraPlayersStore } from './extra-players.store';
import { GameService } from './game.service';
import { GAME } from './game.tokens';
import { newToken } from './room.util';

@Controller('avatars')
export class AvatarsController {
  constructor(
    @Inject(GAME) private readonly game: GameService,
    @Inject(EXTRA_PLAYERS) private readonly extras: ExtraPlayersStore,
  ) {}

  @Get()
  async list(): Promise<AvatarView[]> {
    const extras = await this.extras.list();
    return [
      ...AVATAR_KEYS.map((key) => ({ key, name: avatarName(key) })),
      ...extras.map(({ key, name }) => ({ key, name })),
    ];
  }

  @Get(':key/photo')
  async photo(@Param('key') key: string, @Res() res: Response) {
    const photo = await this.extras.photo(key);
    if (!photo) throw new NotFoundException('No such player');
    res.set({ 'Content-Type': 'image/jpeg', 'Cache-Control': 'public, max-age=86400, immutable' });
    res.send(Buffer.from(photo, 'base64'));
  }

  // The photo is the raw request body.
  @Post()
  async add(@Query('token') token: string, @Query('name') rawName: string, @Req() req: Request): Promise<AvatarView> {
    await this.game.requireHost(token);
    const name = typeof rawName === 'string' ? rawName.trim() : '';
    if (!name || name.length > MAX_NAME_LENGTH) throw new BadRequestException(`Enter a name of up to ${MAX_NAME_LENGTH} characters`);
    if (req.headers['content-type'] !== 'image/jpeg' || !Buffer.isBuffer(req.body) || req.body.length === 0) {
      throw new BadRequestException('Send the photo as image/jpeg');
    }
    if (req.body.length > MAX_PHOTO_BYTES) throw new BadRequestException('That photo is too big');
    const taken = (await this.list()).some((other) => other.name.toLowerCase() === name.toLowerCase());
    if (taken) throw new BadRequestException(`${name} is already on the list`);

    const key = `${EXTRA_PREFIX}${newToken()}`;
    await this.extras.add({ key, name, addedAt: Date.now() }, req.body.toString('base64'));
    return { key, name };
  }

  @Delete(':key')
  async remove(@Param('key') key: string, @Query('token') token: string): Promise<void> {
    const room = await this.game.requireHost(token);
    if (Object.values(room.players).some((player) => player.avatar === key)) {
      throw new BadRequestException('They have already joined');
    }
    await this.extras.remove(key);
  }
}

// As in JoinRoomDto.
const MAX_NAME_LENGTH = 24;
// Upstash takes requests of up to 1 MB, and base64 adds a third.
const MAX_PHOTO_BYTES = 700_000;
