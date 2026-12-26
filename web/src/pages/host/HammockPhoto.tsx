import { useEffect, useState } from 'react';
import { audio } from '../../audio';
import { Sparkles } from '../../components/Sparkles';
import { useFirstSpace } from '../../hooks/useFirstSpace';

// The hammock Joey lies down in. Space has him hear Fairy Halsema's spell again
// as in a dream, with sparkles; the next one goes on.
export function HammockPhoto() {
  const [dreaming, setDreaming] = useState(false);

  useFirstSpace(() => {
    audio.play('fairyDream');
    setDreaming(true);
  });
  useEffect(() => () => audio.stop('fairyDream'), []);

  return (
    <div className="story-photo hammock-photo">
      <img src={HAMMOCK_PHOTO} alt="" />
      {dreaming && <Sparkles {...STAR} />}
    </div>
  );
}

export const HAMMOCK_PHOTO = '/images/hammock.jpg';
// The star in the picture, in percentages.
const STAR = { x: 58.4, y: 69.6 };
