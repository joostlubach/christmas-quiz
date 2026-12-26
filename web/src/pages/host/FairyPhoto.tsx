import { useState } from 'react';
import { useFirstSpace } from '../../hooks/useFirstSpace';
import { useSlideSounds, type SlideSound } from '../../hooks/useSlideSounds';

// Fairy Halsema at her window, slowly zooming in on her (the Ken Burns effect)
// while she speaks. Space has her cast her spell; the next one goes on.
export function FairyPhoto() {
  const [casting, setCasting] = useState(false);

  useFirstSpace(() => setCasting(true));
  useSlideSounds(casting ? SPELL : SPEECH);

  return (
    <div className="story-photo fairy-photo">
      <img src={FAIRY_PHOTO} alt="" />
    </div>
  );
}

export const FAIRY_PHOTO = '/images/fairy.jpeg';
// At the tail end of angel-choir.mp3. It starts with a second of just the street.
const SPEECH: SlideSound[] = [{ key: 'fairySpeech', delayMs: 2_000, fadeInMs: 1_000 }];
const SPELL: SlideSound[] = [{ key: 'fairySpell', delayMs: 0 }];
