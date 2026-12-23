import { HostRoomView } from '../../types';
import { t } from '../../texts';

// One photo of the story; the host does the talking.
export function HostStory({ view, onNext }: { view: HostRoomView; onNext: () => void }) {
  const slide = view.slide;
  if (!slide) return null;
  const last = view.slideIndex >= view.slideCount - 1;

  return (
    <div className="page story">
      <img
        key={`${view.currentQuestionIndex}-${view.slideIndex}`}
        className="story-photo"
        src={slide.imageUrl}
        alt=""
      />
      {slide.caption && <p className="story-caption">{slide.caption}</p>}
      <div className="story-footer">
        <div className="story-dots">
          {Array.from({ length: view.slideCount }, (_, i) => (
            <span key={i} className={i === view.slideIndex ? 'current' : i < view.slideIndex ? 'seen' : ''} />
          ))}
        </div>
        <button className="btn btn-primary" onClick={onNext}>
          {last ? t('host.story.done') : t('host.story.next')}
        </button>
      </div>
    </div>
  );
}
