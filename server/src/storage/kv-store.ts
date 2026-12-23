import { Redis } from '@upstash/redis';
import { Player, PlayerAnswer, Reaction, Room } from '../game/types';
import { MAX_REACTIONS, RoomStore } from './store.interface';
import { AnswerEntry, StoredPlayer, StoredRoom, answerField, assembleRoom, baseOf, storedPlayer } from './room-parts';

const TTL_SECONDS = 60 * 60 * 12; // the room auto-expires after 12h

// Works with any Vercel Marketplace Redis integration (Upstash) -- these
// set either the legacy KV_REST_API_* vars or the newer UPSTASH_REDIS_REST_*
// vars depending on how the integration was added.
function redisFromEnv(): Redis {
  const url = process.env.KV_REST_API_URL ?? process.env.UPSTASH_REDIS_REST_URL!;
  const token = process.env.KV_REST_API_TOKEN ?? process.env.UPSTASH_REDIS_REST_TOKEN!;
  return new Redis({ url, token });
}

// `prefix` keeps the runthrough room apart from the real one.
export class KvRoomStore implements RoomStore {
  private redis = redisFromEnv();
  private readonly roomKey: string;
  // Hash of players by avatar, so HSETNX claims an avatar atomically.
  private readonly playersKey: string;
  // Hash of answers by "playerId:questionId", so HSETNX takes only the first answer.
  private readonly answersKey: string;
  private readonly reactionsKey: string;

  constructor(prefix: string) {
    this.roomKey = `${prefix}:room`;
    this.playersKey = `${prefix}:players`;
    this.answersKey = `${prefix}:answers`;
    this.reactionsKey = `${prefix}:reactions`;
  }

  async get(): Promise<Room | null> {
    const [base, players, answers] = await this.redis
      .pipeline()
      .get<StoredRoom>(this.roomKey)
      .hgetall<Record<string, StoredPlayer>>(this.playersKey)
      .hgetall<Record<string, PlayerAnswer>>(this.answersKey)
      .exec<[StoredRoom | null, Record<string, StoredPlayer> | null, Record<string, PlayerAnswer> | null]>();
    if (!base) return null;
    return assembleRoom(base, Object.values(players ?? {}), answers ?? {});
  }

  async set(room: Room): Promise<void> {
    await this.redis.set(this.roomKey, baseOf(room), { ex: TTL_SECONDS });
  }

  async delete(): Promise<void> {
    await this.redis.del(this.roomKey, this.playersKey, this.answersKey, this.reactionsKey);
  }

  async addPlayer(player: Player): Promise<boolean> {
    const [added] = await this.redis
      .pipeline()
      .hsetnx(this.playersKey, player.avatar, storedPlayer(player))
      .expire(this.playersKey, TTL_SECONDS)
      .exec<[number, number]>();
    return added === 1;
  }

  async addAnswer({ playerId, questionId, answer }: AnswerEntry): Promise<boolean> {
    const [added] = await this.redis
      .pipeline()
      .hsetnx(this.answersKey, answerField(playerId, questionId), answer)
      .expire(this.answersKey, TTL_SECONDS)
      .exec<[number, number]>();
    return added === 1;
  }

  async setAnswers(entries: AnswerEntry[]): Promise<void> {
    if (entries.length === 0) return;
    const fields = Object.fromEntries(entries.map((e) => [answerField(e.playerId, e.questionId), e.answer]));
    await this.redis.pipeline().hset(this.answersKey, fields).expire(this.answersKey, TTL_SECONDS).exec();
  }

  async deleteAnswers(questionId: string, playerIds: string[]): Promise<void> {
    if (playerIds.length === 0) return;
    await this.redis.hdel(this.answersKey, ...playerIds.map((id) => answerField(id, questionId)));
  }

  async addReaction(reaction: Reaction): Promise<void> {
    await this.redis.lpush(this.reactionsKey, reaction);
    await this.redis.ltrim(this.reactionsKey, 0, MAX_REACTIONS - 1);
    await this.redis.expire(this.reactionsKey, TTL_SECONDS);
  }

  async recentReactions(): Promise<Reaction[]> {
    const newestFirst = await this.redis.lrange<Reaction>(this.reactionsKey, 0, MAX_REACTIONS - 1);
    return newestFirst.reverse();
  }
}
