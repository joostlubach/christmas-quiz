import { useEffect, useState } from 'react';
import { HostPlayerAnswer, HostRoomView } from '../../types';
import { AnswerOption } from '../../components/AnswerOption';
import { TallyList } from '../../components/TallyList';
import { isCorrectOption } from '../../scoring';
import { CorrectTally } from './CorrectTally';
import { PlayerAnswerView } from './PlayerAnswerView';
import { PlayerPicker } from './PlayerPicker';
import { FamilyTree } from '../../components/FamilyTree';
import { toPlacement } from '../../familyTree';
import { PriceMap } from '../../components/PriceMap';
import { PriceList } from '../../components/PriceList';
import { NumberGuessReveal } from './NumberGuessReveal';
import { PourReveal } from './PourReveal';
import { StopClockReveal } from './StopClockReveal';
import { SwipeReveal } from './SwipeReveal';
import { RestartQuestion } from './RestartQuestion';
import { RouteReveal } from './RouteReveal';
import { t } from '../../texts';

export function HostReveal({
  view,
  loadAnswer,
  onRestart,
}: {
  view: HostRoomView;
  loadAnswer: (playerId: string) => Promise<HostPlayerAnswer>;
  onRestart: () => void;
}) {
  const question = view.question!;
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [shown, setShown] = useState<HostPlayerAnswer | null>(null);

  useEffect(() => {
    if (!selectedId) {
      setShown(null);
      return;
    }
    let cancelled = false;
    loadAnswer(selectedId).then(
      (answer) => !cancelled && setShown(answer),
      () => {},
    );
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedId]);
  const maxCount = Math.max(1, ...view.optionCounts);
  const correctTally = <CorrectTally guesses={view.guesses} partialCredit={question.type !== 'multiple_choice'} />;

  return (
    <div className="page">
      <PlayerPicker players={view.players} selectedId={selectedId} onSelect={setSelectedId}>
        {view.guesses.length > 0 && <RestartQuestion onRestart={onRestart} />}
      </PlayerPicker>
      <h1 className="title">{t('host.reveal.title')}</h1>
      {question.type === 'multiple_choice' && question.imageUrl && (
        <img className="question-image" src={question.imageUrl} alt="" />
      )}

      {selectedId ? (
        shown?.playerId === selectedId && <PlayerAnswerView question={question} player={shown} />
      ) : question.type === 'multiple_choice' ? (
        <>
          <div className="option-grid">
            {question.options.map((text, i) => (
              <AnswerOption
                key={i}
                index={i}
                text={text}
                count={view.optionCounts[i] ?? 0}
                maxCount={maxCount}
                revealed
                isCorrect={question.correctIndex !== undefined && isCorrectOption(question.correctIndex, i)}
              />
            ))}
          </div>
          {correctTally}
        </>
      ) : question.type === 'price_map' ? (
        <>
          <div className="price-reveal">
            <PriceMap
              mapUrl={question.mapUrl}
              aspectRatio={question.aspectRatio}
              hotels={question.hotels}
              prices={question.correctPrices ?? question.hotels.map(() => null)}
              large
            />
            <PriceList
              hotels={question.hotels}
              prices={question.correctPrices ?? []}
              extras={question.hotels.map((_, h) => `${view.optionCounts[h] ?? 0} ✅`)}
            />
          </div>
          {correctTally}
        </>
      ) : question.type === 'rank_order' ? (
        <>
          <p className="hint">{t('host.reveal.rankHint', { top: question.topLabel })}</p>
          <TallyList
            items={(question.items ?? []).map(
              (item, i) => `${i + 1}. ${item.label}${item.detail ? ` · ${item.detail}` : ''}`,
            )}
            counts={view.optionCounts}
          />
          {correctTally}
        </>
      ) : question.type === 'multi_select' ? (
        <>
          <MultiSelectTally
            options={question.options}
            counts={view.optionCounts}
            correctIndexes={question.correctIndexes ?? []}
            order={question.revealOrder}
          />
          {correctTally}
        </>
      ) : question.type === 'stop_clock' ? (
        <StopClockReveal targetSec={question.targetSec} guesses={view.guesses} />
      ) : question.type === 'pour' ? (
        <PourReveal
          ingredients={question.ingredients}
          recipe={question.recipe ?? []}
          glassMl={question.glassMl}
          guesses={view.guesses}
        />
      ) : question.type === 'swipe' ? (
        <>
          <SwipeReveal
            cards={question.cards}
            sides={question.sides}
            correctSides={question.correctSides ?? []}
            counts={view.optionCounts}
          />
          {correctTally}
        </>
      ) : question.type === 'number_guess' ? (
        <>
          <NumberGuessReveal correctNumber={question.correctNumber ?? 0} guesses={view.guesses} />
          {correctTally}
        </>
      ) : question.type === 'family_tree' ? (
        <>
          <FamilyTree
            names={question}
            placement={toPlacement(question.correctSelection ?? [], question)}
            notes={view.optionCounts.map((count) => `${count} ✅`)}
            large
          />
          {correctTally}
        </>
      ) : question.type === 'route_build' ? (
        <>
          <RouteReveal steps={question.steps} routes={question.routes ?? []} counts={view.optionCounts} />
          {correctTally}
        </>
      ) : null}
    </div>
  );
}

// The correct options in one list, the wrong ones in a second list next to it.
function MultiSelectTally({
  options,
  counts,
  correctIndexes,
  order = options.map((_, i) => i),
}: {
  options: string[];
  counts: number[];
  correctIndexes: number[];
  order?: number[];
}) {
  const maxCount = Math.max(1, ...counts);
  const list = (correct: boolean) => {
    const indexes = order.filter((i) => correctIndexes.includes(i) === correct);
    if (indexes.length === 0) return null;
    return (
      <TallyList
        items={indexes.map((i) => options[i])}
        counts={indexes.map((i) => counts[i] ?? 0)}
        isCorrect={() => correct}
        maxCount={maxCount}
      />
    );
  };
  return (
    <div className="tally-columns">
      {list(true)}
      {list(false)}
    </div>
  );
}
