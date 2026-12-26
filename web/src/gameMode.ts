import { GroupPhotoStep, RoomStatus, SlideKind } from './types';

// Decides the music.
export type GameMode = 'lobby' | 'story' | 'act-end' | 'questions' | 'ending' | 'credits';

export function gameMode(status: RoomStatus, groupPhoto?: GroupPhotoStep, kind?: SlideKind): GameMode {
  if (groupPhoto === 'waiting') return 'ending';
  if (groupPhoto) return 'credits';
  if (status === 'category' && kind === 'act-end') return 'act-end';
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
