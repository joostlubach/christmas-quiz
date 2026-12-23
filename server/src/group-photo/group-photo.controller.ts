import { BadRequestException, Controller, Get, NotFoundException, Post, Query, Req, Res } from '@nestjs/common';
import { Request, Response } from 'express';
import { addCharacters } from './gemini';
import { GroupPhotoStatus, GroupPhotoStore, ImageKind, StoredImage, newGroupPhotoStore } from './group-photo.store';

// /photo uploads the group photo here; the last photo slide shows what Gemini
// makes of it. Generating runs inside the upload request, so it also works
// on Vercel, where nothing runs after the response.
@Controller('group-photo')
export class GroupPhotoController {
  private store: GroupPhotoStore = newGroupPhotoStore();

  @Get()
  async status(): Promise<GroupPhotoView> {
    const status = await this.store.status();
    if (!status) return { state: 'none', version: 0 };
    if (status.state === 'generating' && Date.now() - status.startedAt > GENERATING_TIMEOUT_MS) {
      return { ...status, state: 'failed', error: 'Generating took too long' };
    }
    return status;
  }

  // The result, or the original until there is one. `?original=1` for the original.
  @Get('image')
  async image(@Query('original') original: string | undefined, @Res() res: Response) {
    const kinds: ImageKind[] = original === '1' ? ['original'] : ['result', 'original'];
    for (const kind of kinds) {
      const image = await this.store.image(kind);
      if (image) {
        res.set({ 'Content-Type': image.mimeType, 'Cache-Control': 'no-store' });
        res.send(Buffer.from(image.base64, 'base64'));
        return;
      }
    }
    throw new NotFoundException('No group photo yet');
  }

  // The photo as the raw request body (Content-Type image/*).
  @Post()
  async upload(@Req() req: Request): Promise<GroupPhotoView> {
    if (!Buffer.isBuffer(req.body) || req.body.length === 0) throw new BadRequestException('Send the photo as image/*');
    const photo = { mimeType: req.headers['content-type'] ?? 'image/jpeg', base64: req.body.toString('base64') };
    await this.store.setImage('original', photo);
    await this.store.setImage('result', null);
    return this.generate(photo);
  }

  @Post('retry')
  async retry(): Promise<GroupPhotoView> {
    const photo = await this.store.image('original');
    if (!photo) throw new NotFoundException('No group photo yet');
    return this.generate(photo);
  }

  private async generate(photo: StoredImage): Promise<GroupPhotoView> {
    const version = Date.now();
    await this.store.setStatus({ state: 'generating', version, startedAt: version });
    let status: GroupPhotoStatus;
    try {
      await this.store.setImage('result', await addCharacters(photo));
      status = { state: 'ready', version: Date.now(), startedAt: version };
    } catch (error) {
      status = { state: 'failed', version, startedAt: version, error: (error as Error).message };
    }
    await this.store.setStatus(status);
    return status;
  }
}

export type GroupPhotoView = Omit<GroupPhotoStatus, 'state' | 'startedAt'> & {
  state: GroupPhotoStatus['state'] | 'none';
};

const GENERATING_TIMEOUT_MS = 3 * 60 * 1000;
