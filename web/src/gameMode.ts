import { GroupPhotoStep, RoomStatus } from './types';

// Decides the music.
export type GameMode = 'lobby' | 'story' | 'questions' | 'final' | 'credits';

export function gameMode(status: RoomStatus, groupPhoto?: GroupPhotoStep): GameMode {
  if (groupPhoto === 'credits' || groupPhoto === 'end') return 'credits';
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
