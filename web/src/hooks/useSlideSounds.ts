import { useEffect } from 'react';
import { audio, type SoundKey } from '../audio';

// Plays sounds one after the other once their slide appears, and fades out when it goes.
// `sounds` has to stay the same array.
export function useSlideSounds(sounds: SlideSound[]) {
  useEffect(() => {
    let timer = 0;
    let cancelEnd = () => {};
    const schedule = (index: number) => {
      const sound = sounds[index];
      if (!sound) return;
      timer = window.setTimeout(() => {
        cancelEnd = audio.onEnd(sound.key, () => schedule(index + 1));
        audio.play(sound.key, 1, sound.fadeInMs);
      }, sound.delayMs);
    };
    schedule(0);

    return () => {
      window.clearTimeout(timer);
      cancelEnd();
      sounds.forEach(({ key }) => audio.stop(key));
    };
  }, [sounds]);
}

export interface SlideSound {
  key: SoundKey;
  // From the slide appearing, or the previous sound ending.
  delayMs: number;
  fadeInMs?: number;
}
