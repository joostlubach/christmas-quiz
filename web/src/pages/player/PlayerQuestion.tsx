import { PlayerRoomView } from '../../types';
import { Countdown } from '../../components/Countdown';
import { Shape } from '../../components/Shape';
import { MultiSelectBoard } from '../../components/MultiSelectBoard';
import { RankOrderBoard } from '../../components/RankOrderBoard';
import { FamilyTreeBoard } from '../../components/FamilyTreeBoard';
import { PriceMapBoard } from '../../components/PriceMapBoard';
import { QuestionText } from '../../components/QuestionText';
import { CoffinBoard } from '../../components/CoffinBoard';
import { NumberGuessBoard } from '../../components/NumberGuessBoard';
import { RouteBuildBoard } from '../../components/RouteBuildBoard';
import { TopFiveBoard } from '../../components/TopFiveBoard';
import { PourBoard } from '../../components/PourBoard';
import { StopClockBoard } from '../../components/StopClockBoard';
import { SwipeBoard } from '../../components/SwipeBoard';
import { TabooBoard } from '../../components/TabooBoard';
import { t } from '../../texts';

export function PlayerQuestion({
  view,
  onAnswer,
}: {
  view: PlayerRoomView;
  onAnswer: (value: number | number[]) => void;
}) {
  if (view.hasAnswered) {
    return (
      <div className="page">
        <h1 className="title">{t('player.question.answeredTitle')}</h1>
        <p className="subtitle">{t('player.question.answeredSubtitle')}</p>
      </div>
    );
  }

  const question = view.question;
  if (!question) return null;

  const startedAt = view.questionStartedAt;

  return (
    <div className="page">
      {/* A clock on screen would give a stop_clock away. */}
      {question.type !== 'stop_clock' && (
        <Countdown startedAt={startedAt} timeLimitSec={question.timeLimitSec} floating />
      )}
      <h1 className="question-text player"><QuestionText text={question.text} /></h1>
      {question.type === 'multiple_choice' && question.imageUrl && (
        <img className="question-image" src={question.imageUrl} alt="" />
      )}

      {question.type === 'multiple_choice' && (
        <div className="option-grid">
          {question.options.map((text, i) => (
            <button key={i} className={`shape-btn shape-${i}`} onClick={() => onAnswer(i)}>
              <Shape index={i} />
              <span style={{ flex: 1, textAlign: 'left' }}>{text}</span>
            </button>
          ))}
        </div>
      )}

      {question.type === 'price_map' && (
        <PriceMapBoard
          mapUrl={question.mapUrl}
          aspectRatio={question.aspectRatio}
          hotels={question.hotels}
          prices={question.prices}
          startedAt={startedAt}
          timeLimitSec={question.timeLimitSec}
          onSubmit={onAnswer}
        />
      )}

      {question.type === 'rank_order' && (
        <RankOrderBoard
          options={question.options}
          topLabel={question.topLabel}
          bottomLabel={question.bottomLabel}
          startedAt={startedAt}
          timeLimitSec={question.timeLimitSec}
          onSubmit={onAnswer}
        />
      )}

      {question.type === 'multi_select' && question.look === 'coffin' && (
        <CoffinBoard
          options={question.options}
          startedAt={startedAt}
          timeLimitSec={question.timeLimitSec}
          onSubmit={onAnswer}
        />
      )}

      {question.type === 'top_five' && (
        <TopFiveBoard
          candidates={view.candidates}
          startedAt={startedAt}
          timeLimitSec={question.timeLimitSec}
          onSubmit={onAnswer}
        />
      )}

      {question.type === 'stop_clock' && (
        <StopClockBoard startedAt={startedAt} timeLimitSec={question.timeLimitSec} onSubmit={onAnswer} />
      )}

      {question.type === 'pour' && (
        <PourBoard
          ingredients={question.ingredients}
          glassMl={question.glassMl}
          startedAt={startedAt}
          timeLimitSec={question.timeLimitSec}
          onSubmit={onAnswer}
        />
      )}

      {question.type === 'swipe' && (
        <SwipeBoard
          cards={question.cards}
          sides={question.sides}
          startedAt={startedAt}
          timeLimitSec={question.timeLimitSec}
          onSubmit={onAnswer}
        />
      )}

      {question.type === 'taboo' && (
        <TabooBoard
          // A fresh one for each round.
          key={question.id}
          playerCount={view.playerCount}
          extraNo={question.extraNo}
          startedAt={startedAt}
          timeLimitSec={question.timeLimitSec}
          onSubmit={onAnswer}
        />
      )}

      {question.type === 'number_guess' && (
        <NumberGuessBoard startedAt={startedAt} timeLimitSec={question.timeLimitSec} onSubmit={onAnswer} />
      )}

      {question.type === 'family_tree' && (
        <FamilyTreeBoard
          families={question.families}
          babies={question.babies}
          startedAt={startedAt}
          timeLimitSec={question.timeLimitSec}
          onSubmit={onAnswer}
        />
      )}

      {question.type === 'route_build' && (
        <RouteBuildBoard
          steps={question.steps}
          startedAt={startedAt}
          timeLimitSec={question.timeLimitSec}
          onSubmit={onAnswer}
        />
      )}

      {question.type === 'multi_select' && question.look !== 'coffin' && (
        <MultiSelectBoard
          options={question.options}
          startedAt={startedAt}
          timeLimitSec={question.timeLimitSec}
          onSubmit={onAnswer}
        />
      )}
    </div>
  );
}
