import { HostRoomView } from '../../types';
import { AnswerOption } from '../../components/AnswerOption';
import { Countdown } from '../../components/Countdown';
import { MenuCard } from '../../components/MenuCard';
import { TravelMap } from '../../components/TravelMap';
import { SketchMap } from '../../components/SketchMap';
import { Vase } from '../../components/MoneyVase';
import { PinMap } from '../../components/PinMap';
import { QuestionText } from '../../components/QuestionText';
import { PhotoStrip } from '../../components/PhotoStrip';
import { usePhotoIndex } from '../../hooks/usePhotoIndex';
import { FamilyTree } from '../../components/FamilyTree';
import { NO_TIE } from '../../familyTree';
import { PriceMap } from '../../components/PriceMap';
import { RouteStepIcon } from '../../components/RouteStepIcon';
import { formatPrice } from '../../priceMap';
import { t } from '../../texts';

// Answering is open; the server moves on to the reveal once time is up or everyone has answered.
// On /runthrough the question isn't running: no clock, no tally.
// No tallies here: they'd give slower players hints.
export function HostQuestion({ view }: { view: HostRoomView }) {
  const question = view.question!;

  return (
    <div className="page">
      <div className="hint">
        {t('host.questionHeader', {
          number: view.currentQuestionIndex + 1,
          total: view.totalQuestions,
          category: view.category?.title ?? '',
          title: question.title,
        })}
      </div>
      <h1 className="question-text"><QuestionText text={question.playerText ?? question.text} /></h1>
      {question.type === 'multiple_choice' && question.imageUrl && (
        <img className="question-image" src={question.imageUrl} alt="" />
      )}
      {view.questionStartedAt !== null && (
        <div className="answer-status">
          <Countdown startedAt={view.questionStartedAt} timeLimitSec={question.timeLimitSec} />
          <div className="answer-tally">
            <span className="answer-tally-count">
              {view.answeredCount} / {view.playerCount}
            </span>
            {t('host.question.answered')}
          </div>
        </div>
      )}
      {question.type === 'menu_order' ? (
        <MenuCard menu={question.menu} wide />
      ) : question.type === 'multiple_choice' ? (
        <div className="option-grid">
          {question.options.map((text, i) => (
            <AnswerOption key={i} index={i} text={text} />
          ))}
        </div>
      ) : question.type === 'travel_map' ? (
        <TravelMap
          mapUrl={question.mapUrl}
          aspectRatio={question.aspectRatio}
          landmarks={question.landmarks}
          stops={question.stops}
          large
        />
      ) : question.type === 'map_pin' ? (
        <>
          <p className="subtitle">{t('host.question.map_pin')}</p>
          <PinMap mapUrl={question.mapUrl} aspectRatio={question.aspectRatio} large />
        </>
      ) : question.type === 'money_vase' ? (
        <>
          <Vase total={null} large />
          <p className="subtitle">{t('host.question.money_vase')}</p>
        </>
      ) : question.type === 'podium_order' ? (
        <p className="subtitle">{t('host.question.podium_order')}</p>
      ) : question.type === 'situation_sketch' ? (
        <>
          <p className="subtitle">{t('host.question.situation_sketch')}</p>
          <SketchMap
            mapUrl={question.mapUrl}
            aspectRatio={question.aspectRatio}
            zoom={question.zoom}
            zoomIn
            pieces={question.pieces}
            large
          />
        </>
      ) : question.type === 'ham_cut' ? (
        <p className="subtitle">{t('host.question.ham_cut')}</p>
      ) : question.type === 'trace_marks' ? (
        <p className="subtitle">{t('host.question.trace_marks')}</p>
      ) : question.type === 'open_answer' ? (
        <p className="subtitle">{t('host.question.open_answer')}</p>
      ) : question.type === 'multi_select' ? (
        <p className="subtitle">{t(question.look === 'coffin' ? 'host.question.coffin' : 'host.question.multi_select')}</p>
      ) : question.type === 'number_guess' ? (
        <p className="subtitle">{t('host.question.number_guess')}</p>
      ) : question.type === 'family_tree' ? (
        <>
          <p className="subtitle">{t('host.question.family_tree')}</p>
          <div className="baby-tray">
            {question.babies.map((name) => (
              <span key={name} className="baby">
                👶 {name}
              </span>
            ))}
          </div>
          <FamilyTree
            families={question.families}
            babies={question.babies}
            ties={question.babies.map(() => NO_TIE)}
            large
          />
        </>
      ) : question.type === 'route_build' ? (
        <>
          <p className="subtitle">{t('host.question.route_build')}</p>
          <div className="route-legend">
            {question.steps.map((step) => (
              <figure key={step}>
                <RouteStepIcon step={step} />
                <figcaption>{step}</figcaption>
              </figure>
            ))}
          </div>
        </>
      ) : question.type === 'price_map' ? (
        <>
          <p className="subtitle">{t('host.question.price_map')}</p>
          <PriceMap
            mapUrl={question.mapUrl}
            aspectRatio={question.aspectRatio}
            hotels={question.hotels}
            prices={question.hotels.map(() => null)}
            large
          />
          <div className="price-tray">
            {question.prices.map((price) => (
              <span key={price} className="price-bubble">
                {formatPrice(price)}
              </span>
            ))}
          </div>
        </>
      ) : question.type === 'rank_order' ? (
        <>
          <p className="subtitle">
            {t('host.question.rank_order', { top: question.topLabel, bottom: question.bottomLabel })}
          </p>
          <div className="rank-order-options">
            {question.options.map((option) => (
              <span key={option}>{option}</span>
            ))}
          </div>
        </>
      ) : question.type === 'multi_text' ? (
        <p className="subtitle">{t('host.question.multi_text')}</p>
      ) : question.type === 'photo_floors' ? (
        <>
          <p className="subtitle">{t('host.question.photo_floors')}</p>
          <LightningPhotos
            photoUrls={question.photoUrls}
            photoTimeSec={question.photoTimeSec}
            startedAt={view.questionStartedAt}
          />
        </>
      ) : (
        <p className="subtitle">{t('host.question.drag_count', { label: question.dragLabel })}</p>
      )}
    </div>
  );
}

// The photos appear next to each other, one at a time, in step with the phones.
function LightningPhotos({
  photoUrls,
  photoTimeSec,
  startedAt,
}: {
  photoUrls: string[];
  photoTimeSec: number;
  startedAt: number | null;
}) {
  const index = usePhotoIndex(startedAt, photoTimeSec, photoUrls.length);
  return <PhotoStrip photoUrls={photoUrls} shown={index + 1} current={index} />;
}
