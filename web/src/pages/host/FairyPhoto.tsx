import { useEffect, useState } from 'react';
import { audio } from '../../audio';
import { useFirstSpace } from '../../hooks/useFirstSpace';
import { useSlideSounds, type SlideSound } from '../../hooks/useSlideSounds';

// Fairy Halsema at her window, slowly zooming in on her (the Ken Burns effect)
// while she speaks. Once the photo is sharp and she's
// done speaking, Space has her cast her spell; the next one goes on.
export function FairyPhoto() {
  const [casting, setCasting] = useState(false);
  const [sharp, setSharp] = useState(false);
  // Muted, there's nothing to wait for.
  const [spoken, setSpoken] = useState(() => audio.isMuted());

  useFirstSpace(sharp && spoken, () => setCasting(true));
  useSlideSounds(casting ? SPELL : SPEECH, () => setSpoken(true));
  useEffect(() => {
    const timer = window.setTimeout(() => setSpoken(true), SPEECH_TIMEOUT_MS);
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <div
      className="story-photo fairy-photo"
      onAnimationEnd={(e) => e.animationName === 'fairy-unblur' && setSharp(true)}
    >
      <img src={FAIRY_PHOTO} alt="" />
    </div>
  );
}

export const FAIRY_PHOTO = '/images/fairy.jpeg';
// At the tail end of angel-choir.mp3. It starts with a second of just the street.
const SPEECH: SlideSound[] = [{ key: 'fairySpeech', delayMs: 2_000, fadeInMs: 1_000 }];
// Past the end of the speech (31s), so Space can't stay stuck if its sound fails or is muted halfway.
const SPEECH_TIMEOUT_MS = 36_000;
const SPELL: SlideSound[] = [{ key: 'fairySpell', delayMs: 0 }];
