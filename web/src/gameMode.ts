import { GroupPhotoStep, RoomStatus } from './types';

// Decides the music.
export type GameMode = 'lobby' | 'story' | 'questions' | 'ending' | 'credits';

export function gameMode(status: RoomStatus, groupPhoto?: GroupPhotoStep): GameMode {
  if (groupPhoto === 'waiting') return 'ending';
  if (groupPhoto) return 'credits';
  switch (status) {
    case 'lobby':
      return 'lobby';
    case 'category':
    case 'story':
      return 'story';
    case 'ended':
      return 'ending';
    default:
      return 'questions';
  }
}
