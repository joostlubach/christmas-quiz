import { useEffect, useState } from 'react';
import { audio } from '../../audio';
import { Sparkles } from '../../components/Sparkles';
import { useFirstSpace } from '../../hooks/useFirstSpace';

// The hammock Joey lies down in. Space has him hear Fairy Halsema's spell again
// as in a dream, with sparkles, while his belly grows; the next one goes on.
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
      <img className={dreaming ? 'hammock-pregnant growing' : 'hammock-pregnant'} src={PREGNANT_PHOTO} alt="" />
      {dreaming && <Sparkles {...BELLY} />}
    </div>
  );
}

export const HAMMOCK_PHOTO = '/images/hammock.jpg';
// The same photo, apart from his belly.
const PREGNANT_PHOTO = '/images/hammock-pregnant.jpg';
// Joey's belly in the picture, in percentages.
const BELLY = { x: 57, y: 70 };
