import { HostRoomView } from '../../types';
import { QuestionText } from '../../components/QuestionText';
import { t } from '../../texts';

// One slide of the story, read out by the host.
export function HostStory({ view, onNext }: { view: HostRoomView; onNext: () => void }) {
  const slide = view.slide;
  if (!slide) return null;
  const last = view.slideIndex >= view.slideCount - 1;

  return (
    <div className="page story">
      <div key={`${view.currentQuestionIndex}-${view.slideIndex}`} className={`story-slide ${slide.imageUrl ? '' : 'text-only'}`}>
        {slide.imageUrl && (
          <div className="story-photo">
            <img src={slide.imageUrl} alt="" />
            {slide.subtitle && (
              <div className="story-subtitle">
                <QuestionText text={slide.subtitle} />
              </div>
            )}
          </div>
        )}
        <p className="story-text">
          <QuestionText text={slide.text} />
        </p>
      </div>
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
