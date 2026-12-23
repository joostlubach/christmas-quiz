import { HostRoomView } from '../../types';
import { t } from '../../texts';
import { HostGroupPhoto } from './HostGroupPhoto';

// One photo of the story; the host does the talking.
export function HostStory({ view, onNext }: { view: HostRoomView; onNext?: () => void }) {
  const slide = view.slide;
  if (!slide) return null;
  const nextIsPhoto = view.deck[view.deckIndex + 1]?.kind === 'image';

  return (
    <div className="page story">
      {slide.groupPhoto ? (
        <HostGroupPhoto caption={slide.caption} />
      ) : (
        <>
          <img key={view.deckIndex} className="story-photo" src={slide.imageUrl} alt="" />
          {slide.caption && <p className="story-caption">{slide.caption}</p>}
        </>
      )}
      {onNext && (
        <button className="btn btn-primary" onClick={onNext}>
          {nextIsPhoto ? t('host.story.next') : t('host.story.done')}
        </button>
      )}
    </div>
  );
}
