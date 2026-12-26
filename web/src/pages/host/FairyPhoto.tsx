import { useSlideSounds, type SlideSound } from '../../hooks/useSlideSounds';

// Fairy Halsema at her window, slowly zooming in on her (the Ken Burns effect)
// while she speaks.
export function FairyPhoto() {
  useSlideSounds(SPEECH);

  return (
    <div className="story-photo fairy-photo">
      <img src={FAIRY_PHOTO} alt="" />
    </div>
  );
}

export const FAIRY_PHOTO = '/images/fairy.jpeg';
const SPEECH: SlideSound[] = [
  // At the tail end of angel-choir.mp3.
  { key: 'fairySpeech1', delayMs: 3_000, fadeInMs: 1_000 },
  { key: 'fairySpeech2', delayMs: 100 },
  { key: 'fairySpeech3', delayMs: 1_300 },
];
