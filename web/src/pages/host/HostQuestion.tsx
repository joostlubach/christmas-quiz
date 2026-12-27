import { HostRoomView } from '../../types';
import { AnswerOption } from '../../components/AnswerOption';
import { Countdown } from '../../components/Countdown';
import { QuestionText } from '../../components/QuestionText';
import { FamilyTree } from '../../components/FamilyTree';
import { toPlacement } from '../../familyTree';
import { PriceMap } from '../../components/PriceMap';
import { RouteQuestionMap } from '../../components/RouteQuestionMap';
import { RouteStepIcon } from '../../components/RouteStepIcon';
import { formatPrice } from '../../priceMap';
import { t } from '../../texts';
import { RestartQuestion } from './RestartQuestion';
import { roundHeader } from './roundHeader';

// Answering is open; the server moves on to the reveal once time is up or everyone has answered.
// No tallies here: they'd give slower players hints.
// A question that was answered before has no clock: it's closed until the host restarts it.
export function HostQuestion({
  view,
  onRestart,
}: {
  view: HostRoomView;
  onRestart: () => void;
}) {
  const question = view.question!;
  const closed = view.questionStartedAt === null;

  return (
    <div className={`page ${WITH_FIGURE.includes(question.type) ? 'with-figure' : ''}`}>
      {closed && (
        <div className="question-restart">
          <RestartQuestion onRestart={onRestart} />
        </div>
      )}
      <div className="hint">
        {question.type === 'top_five' || question.type === 'taboo'
          ? roundHeader(view, question)
          : t('host.questionHeader', {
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
          {/* A clock on screen would give a stop_clock away. */}
          {question.type !== 'stop_clock' && (
            <Countdown startedAt={view.questionStartedAt} timeLimitSec={question.timeLimitSec} />
          )}
          <div className="answer-tally">
            <span className="answer-tally-count">
              {view.answeredCount} / {view.playerCount}
            </span>
            {t('host.question.answered')}
          </div>
        </div>
      )}
      {question.type === 'multiple_choice' ? (
        <div className="option-grid">
          {question.options.map((text, i) => (
            <AnswerOption key={i} index={i} text={text} />
          ))}
        </div>
      ) : question.type === 'multi_select' ? (
        <p className="subtitle">{t(question.look === 'coffin' ? 'host.question.coffin' : 'host.question.multi_select')}</p>
      ) : question.type === 'top_five' ? (
        <p className="subtitle">{t('host.topFive.instruction')}</p>
      ) : question.type === 'stop_clock' || question.type === 'pour' || question.type === 'taboo' ? (
        <p className="subtitle">{t(`host.question.${question.type}`)}</p>
      ) : question.type === 'swipe' ? (
        <p className="subtitle">
          {t('host.question.swipe', { left: question.sides[0], right: question.sides[1] })}
        </p>
      ) : question.type === 'number_guess' ? (
        <p className="subtitle">{t('host.question.number_guess')}</p>
      ) : question.type === 'family_tree' ? (
        <>
          <p className="subtitle">{t('host.question.family_tree')}</p>
          <div className="baby-tray">
            {question.mothers.map((name) => (
              <span key={name} className="family-mother">
                {name}
              </span>
            ))}
            {question.babies.map((name) => (
              <span key={name} className="baby">
                {name}
              </span>
            ))}
          </div>
          <FamilyTree
            names={question}
            placement={toPlacement([], question)}
            large
          />
        </>
      ) : question.type === 'route_build' ? (
        <>
          <p className="subtitle">{t('host.question.route_build')}</p>
          <div className="route-question">
            <RouteQuestionMap />
            <div className="route-legend">
              {question.steps.map((step) => (
                <figure key={step}>
                  <RouteStepIcon step={step} />
                  <figcaption>{step}</figcaption>
                </figure>
              ))}
            </div>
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
      ) : null}
    </div>
  );
}

// Types with something big to look at, which goes next to the question.
const WITH_FIGURE = ['price_map', 'family_tree'];
