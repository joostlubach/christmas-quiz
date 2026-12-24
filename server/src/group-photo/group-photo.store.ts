import { Redis } from '@upstash/redis';

// The uploaded group photo and Gemini's version of it. The images live under
// their own keys, so polling the status never loads them.
export interface GroupPhotoStore {
  status(): Promise<GroupPhotoStatus | null>;
  setStatus(status: GroupPhotoStatus): Promise<void>;
  image(which: ImageKind): Promise<StoredImage | null>;
  setImage(which: ImageKind, image: StoredImage | null): Promise<void>;
}

export function newGroupPhotoStore(): GroupPhotoStore {
  return hasKv() ? new KvGroupPhotoStore() : new MemoryGroupPhotoStore();
}

export interface GroupPhotoStatus {
  // `review`: made, but not accepted on the phone yet; `ready`: accepted, on the big screen.
  state: 'generating' | 'review' | 'failed' | 'ready';
  // Changes with every new image, so the big screen knows to reload it.
  version: number;
  startedAt: number;
  error?: string;
}

export interface StoredImage {
  mimeType: string;
  base64: string;
}

export type ImageKind = 'original' | 'result';

class KvGroupPhotoStore implements GroupPhotoStore {
  private redis = new Redis({
    url: process.env.KV_REST_API_URL ?? process.env.UPSTASH_REDIS_REST_URL!,
    token: process.env.KV_REST_API_TOKEN ?? process.env.UPSTASH_REDIS_REST_TOKEN!,
  });

  status() {
    return this.redis.get<GroupPhotoStatus>(`${PREFIX}:status`);
  }

  async setStatus(status: GroupPhotoStatus) {
    await this.redis.set(`${PREFIX}:status`, status, { ex: TTL_SECONDS });
  }

  image(which: ImageKind) {
    return this.redis.get<StoredImage>(`${PREFIX}:${which}`);
  }

  async setImage(which: ImageKind, image: StoredImage | null) {
    if (image) await this.redis.set(`${PREFIX}:${which}`, image, { ex: TTL_SECONDS });
    else await this.redis.del(`${PREFIX}:${which}`);
  }
}

class MemoryGroupPhotoStore implements GroupPhotoStore {
  private current: GroupPhotoStatus | null = null;
  private images = new Map<ImageKind, StoredImage>();

  async status() {
    return this.current;
  }

  async setStatus(status: GroupPhotoStatus) {
    this.current = status;
  }

  async image(which: ImageKind) {
    return this.images.get(which) ?? null;
  }

  async setImage(which: ImageKind, image: StoredImage | null) {
    if (image) this.images.set(which, image);
    else this.images.delete(which);
  }
}

const PREFIX = 'christmas-quiz:group-photo';
const TTL_SECONDS = 60 * 60 * 24 * 7;

function hasKv(): boolean {
  return Boolean(
    (process.env.KV_REST_API_URL && process.env.KV_REST_API_TOKEN) ||
      (process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN),
  );
}
