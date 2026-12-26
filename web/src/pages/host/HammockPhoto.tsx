import { useEffect, useState } from 'react';
import { audio } from '../../audio';
import { Sparkles } from '../../components/Sparkles';
import { useFirstSpace } from '../../hooks/useFirstSpace';

// The hammock Joey lies down in. Space has him hear Fairy Halsema's spell again
// as in a dream (once both photos are there), with sparkles, while his belly grows; the next one goes on.
export function HammockPhoto() {
  const [dreaming, setDreaming] = useState(false);
  const [slidIn, setSlidIn] = useState(false);
  const [loaded, setLoaded] = useState<string[]>([]);
  // A photo that fails counts too, or Space would stay stuck.
  const onLoaded = (photo: string) => setLoaded((prev) => (prev.includes(photo) ? prev : [...prev, photo]));

  useFirstSpace(slidIn && loaded.length === 2, () => {
    audio.play('fairyDream');
    setDreaming(true);
  });
  useEffect(() => () => audio.stop('fairyDream'), []);

  return (
    <div
      className="story-photo hammock-photo"
      onAnimationEnd={(e) => e.animationName === 'story-slide-in' && setSlidIn(true)}
    >
      <img
        src={HAMMOCK_PHOTO}
        alt=""
        onLoad={() => onLoaded(HAMMOCK_PHOTO)}
        onError={() => onLoaded(HAMMOCK_PHOTO)}
      />
      <img
        className={dreaming ? 'hammock-pregnant growing' : 'hammock-pregnant'}
        src={PREGNANT_PHOTO}
        alt=""
        onLoad={() => onLoaded(PREGNANT_PHOTO)}
        onError={() => onLoaded(PREGNANT_PHOTO)}
      />
      {dreaming && <Sparkles {...BELLY} />}
    </div>
  );
}

export const HAMMOCK_PHOTO = '/images/hammock.jpg';
// The same photo, apart from his belly.
const PREGNANT_PHOTO = '/images/hammock-pregnant.jpg';
// Joey's belly in the picture, in percentages.
const BELLY = { x: 57, y: 70 };
