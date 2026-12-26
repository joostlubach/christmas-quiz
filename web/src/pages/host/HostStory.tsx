import { HostRoomView } from '../../types';
import { FAIRY_PHOTO, FairyPhoto } from './FairyPhoto';
import { HAMMOCK_PHOTO, HammockPhoto } from './HammockPhoto';
import { HostGroupPhoto } from './HostGroupPhoto';
import { HostGroupPhotoWaiting } from './HostGroupPhotoWaiting';

// One photo of the story; the host does the talking.
export function HostStory({ view, creditsCued, onCreditsDone }: Props) {
  const slide = view.slide;
  if (!slide) return null;

  return (
    <div className="page story">
      {slide.groupPhoto === 'waiting' ? (
        <HostGroupPhotoWaiting />
      ) : slide.groupPhoto ? (
        <HostGroupPhoto
          step={creditsCued ? 'credits' : slide.groupPhoto}
          caption={slide.caption}
          players={view.players}
          onCreditsDone={onCreditsDone}
        />
      ) : (
        <>
          {slide.imageUrl === FAIRY_PHOTO ? (
            <FairyPhoto key={view.deckIndex} />
          ) : slide.imageUrl === HAMMOCK_PHOTO ? (
            <HammockPhoto key={view.deckIndex} />
          ) : (
            <img key={view.deckIndex} className="story-photo" src={slide.imageUrl} alt="" />
          )}
          {slide.caption && <p className="story-caption">{slide.caption}</p>}
        </>
      )}
    </div>
  );
}

interface Props {
  view: HostRoomView;
  creditsCued?: boolean;
  onCreditsDone: () => void;
}
