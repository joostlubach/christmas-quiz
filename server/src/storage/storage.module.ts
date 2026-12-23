import { Module } from '@nestjs/common';
import { ROOM_STORE, RUNTHROUGH_STORE, RoomStore } from './store.interface';
import { MemoryRoomStore } from './memory-store';
import { KvRoomStore } from './kv-store';

@Module({
  providers: [
    { provide: ROOM_STORE, useFactory: () => newStore('christmas-quiz') },
    { provide: RUNTHROUGH_STORE, useFactory: () => newStore('christmas-quiz:runthrough') },
  ],
  exports: [ROOM_STORE, RUNTHROUGH_STORE],
})
export class StorageModule {}

function newStore(prefix: string): RoomStore {
  return hasKv ? new KvRoomStore(prefix) : new MemoryRoomStore();
}

const hasKv = Boolean(
  (process.env.KV_REST_API_URL && process.env.KV_REST_API_TOKEN) ||
    (process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN),
);
