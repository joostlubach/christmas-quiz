import { useEffect, useRef, useState } from 'react';
import { audio } from '../audio';
import { HostRoomView } from '../types';

// Goes from the group photo to the credits when Mariah starts singing. True from
// that moment, as the server's answer only comes with the next poll.
export function useCreditsCue(view: HostRoomView | null, goTo: (index: number) => void): boolean {
  const photoIndex = view?.slide?.groupPhoto === 'photo' ? view.deckIndex : null;
  const [cued, setCued] = useState(false);
  const latestGoTo = useRef(goTo);
  latestGoTo.current = goTo;

  useEffect(() => {
    setCued(false);
    if (photoIndex === null) return;
    return audio.onReach('credits', SINGING_AT_S, () => {
      setCued(true);
      latestGoTo.current(photoIndex + 1);
    });
  }, [photoIndex]);

  return cued && photoIndex !== null;
}

// In all-i-want.mp3.
const SINGING_AT_S = 6.4;
