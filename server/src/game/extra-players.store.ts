import { Redis } from '@upstash/redis';

// Players the host added in the lobby. Kept apart from the room, so they
// survive starting a new one.
export interface ExtraPlayersStore {
  list(): Promise<ExtraPlayer[]>;
  photo(key: string): Promise<string | null>;
  add(player: ExtraPlayer, photoBase64: string): Promise<void>;
  remove(key: string): Promise<void>;
}

export function newExtraPlayersStore(): ExtraPlayersStore {
  return hasKv() ? new KvExtraPlayersStore() : new MemoryExtraPlayersStore();
}

export interface ExtraPlayer {
  // Starts with EXTRA_PREFIX, which tells the web app where the photo is.
  key: string;
  name: string;
  addedAt: number;
}

export const EXTRA_PREFIX = 'extra-';
export const EXTRA_PLAYERS = Symbol('EXTRA_PLAYERS');

class KvExtraPlayersStore implements ExtraPlayersStore {
  private redis = new Redis({
    url: process.env.KV_REST_API_URL ?? process.env.UPSTASH_REDIS_REST_URL!,
    token: process.env.KV_REST_API_TOKEN ?? process.env.UPSTASH_REDIS_REST_TOKEN!,
  });

  async list() {
    const players = await this.redis.hgetall<Record<string, ExtraPlayer>>(LIST_KEY);
    return Object.values(players ?? {}).sort((a, b) => a.addedAt - b.addedAt);
  }

  async photo(key: string) {
    return (await this.redis.get<{ base64: string }>(photoKey(key)))?.base64 ?? null;
  }

  async add(player: ExtraPlayer, photoBase64: string) {
    await this.redis.set(photoKey(player.key), { base64: photoBase64 }, { ex: TTL_SECONDS });
    await this.redis.pipeline().hset(LIST_KEY, { [player.key]: player }).expire(LIST_KEY, TTL_SECONDS).exec();
  }

  async remove(key: string) {
    await this.redis.pipeline().hdel(LIST_KEY, key).del(photoKey(key)).exec();
  }
}

class MemoryExtraPlayersStore implements ExtraPlayersStore {
  private players = new Map<string, { player: ExtraPlayer; photo: string }>();

  async list() {
    return [...this.players.values()].map(({ player }) => player);
  }

  async photo(key: string) {
    return this.players.get(key)?.photo ?? null;
  }

  async add(player: ExtraPlayer, photoBase64: string) {
    this.players.set(player.key, { player, photo: photoBase64 });
  }

  async remove(key: string) {
    this.players.delete(key);
  }
}

const LIST_KEY = 'christmas-quiz:extra-players';
const TTL_SECONDS = 60 * 60 * 24 * 7;

function photoKey(key: string): string {
  return `${LIST_KEY}:${key}`;
}

function hasKv(): boolean {
  return Boolean(
    (process.env.KV_REST_API_URL && process.env.KV_REST_API_TOKEN) ||
      (process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN),
  );
}
