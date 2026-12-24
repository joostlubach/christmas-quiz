import { RoomStatus } from './types';

// Decides the music and whether players can react (not during the story).
export type GameMode = 'lobby' | 'story' | 'questions' | 'final';

export function gameMode(status: RoomStatus): GameMode {
  switch (status) {
    case 'lobby':
      return 'lobby';
    case 'category':
    case 'story':
      return 'story';
    case 'ended':
      return 'final';
    default:
      return 'questions';
  }
}
