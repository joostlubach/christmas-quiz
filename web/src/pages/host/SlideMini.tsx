import { QuestionText } from '../../components/QuestionText';
import { t } from '../../texts';
import { DeckCard, Slide } from '../../types';
import { GROUP_PHOTO_DUMMY } from './HostGroupPhoto';

// A slide in miniature, to recognise it by in the Go To box.
export function SlideMini({ card }: { card: DeckCard }) {
  switch (card.kind) {
    case 'act':
      return <b className="slide-mini-act">{card.title}</b>;
    case 'image':
      return <Photo slide={card.slide!} />;
    case 'question':
      return (
        <>
          <small>{t('host.intro.header', { number: card.question + 1 })}</small>
          <b>{card.title}</b>
          <span className="slide-mini-text">
            <QuestionText text={card.text ?? ''} />
          </span>
        </>
      );
    case 'results':
      return (
        <>
          <small>{t('host.jump.results', { number: card.question + 1 })}</small>
          <b>{card.title}</b>
          <span className="slide-mini-text">
            <QuestionText text={card.text ?? ''} />
          </span>
        </>
      );
    case 'final':
      return <b>{t('host.jump.finale')}</b>;
  }
}

function Photo({ slide }: { slide: Slide }) {
  if (slide.groupPhoto === 'waiting') return <b>{t('groupPhoto.host.waitingTitle')}</b>;
  if (slide.groupPhoto === 'credits') return <b>{t('host.jump.credits')}</b>;
  return (
    <>
      <img src={slide.groupPhoto ? GROUP_PHOTO_DUMMY : slide.imageUrl} alt="" />
      {slide.caption && <span className="slide-mini-caption">{slide.caption}</span>}
    </>
  );
}
