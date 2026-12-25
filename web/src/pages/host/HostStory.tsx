import { HostRoomView } from '../../types';
import { t } from '../../texts';
import { FAIRY_PHOTO, FairyPhoto } from './FairyPhoto';
import { HostGroupPhoto } from './HostGroupPhoto';
import { HostGroupPhotoWaiting } from './HostGroupPhotoWaiting';

// One photo of the story; the host does the talking.
export function HostStory({ view, creditsCued, onNext }: { view: HostRoomView; creditsCued?: boolean; onNext?: () => void }) {
  const slide = view.slide;
  if (!slide) return null;
  const next = view.deck[view.deckIndex + 1];
  // Space goes on from there.
  const justPhoto = slide.groupPhoto && slide.groupPhoto !== 'waiting';

  return (
    <div className="page story">
      {slide.groupPhoto === 'waiting' ? (
        <HostGroupPhotoWaiting />
      ) : slide.groupPhoto ? (
        <HostGroupPhoto step={creditsCued ? 'credits' : slide.groupPhoto} caption={slide.caption} />
      ) : (
        <>
          {slide.imageUrl === FAIRY_PHOTO ? (
            <FairyPhoto key={view.deckIndex} />
          ) : (
            <img key={view.deckIndex} className="story-photo" src={slide.imageUrl} alt="" />
          )}
          {slide.caption && <p className="story-caption">{slide.caption}</p>}
        </>
      )}
      {onNext && next && !justPhoto && (
        <button className="btn btn-primary" onClick={onNext}>
          {next.kind === 'final' ? t('host.reveal.toFinale') : next.kind === 'image' ? t('host.story.next') : t('host.story.done')}
        </button>
      )}
    </div>
  );
}
