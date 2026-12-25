import { useEffect, useState } from 'react';
import { HostPlayerAnswer, HostRoomView } from '../../types';
import { AnswerOption } from '../../components/AnswerOption';
import { TallyList } from '../../components/TallyList';
import { isCorrectOption } from '../../scoring';
import { CorrectTally } from './CorrectTally';
import { PlayerAnswerView } from './PlayerAnswerView';
import { PlayerPicker } from './PlayerPicker';
import { FamilyTree } from '../../components/FamilyTree';
import { PriceMap } from '../../components/PriceMap';
import { PriceList } from '../../components/PriceList';
import { NumberGuessReveal } from './NumberGuessReveal';
import { RouteReveal } from './RouteReveal';
import { t } from '../../texts';

export function HostReveal({
  view,
  onNext,
  loadAnswer,
}: {
  view: HostRoomView;
  // Without it, no next button: the runthrough uses arrows.
  onNext?: () => void;
  loadAnswer: (playerId: string) => Promise<HostPlayerAnswer>;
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
      {/* The runthrough's players are NPCs; nobody to single out. */}
      {!view.runthrough && <PlayerPicker players={view.players} selectedId={selectedId} onSelect={setSelectedId} />}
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
      ) : question.type === 'number_guess' ? (
        <>
          <NumberGuessReveal correctNumber={question.correctNumber ?? 0} guesses={view.guesses} />
          {correctTally}
        </>
      ) : question.type === 'family_tree' ? (
        <>
          <FamilyTree
            families={question.families}
            babies={question.babies}
            ties={question.correctTies ?? []}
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

      {onNext && (
        <button
          className="btn btn-primary btn-lg"
          onClick={onNext}
        >
          {view.afterReveal === 'story'
            ? t('host.reveal.toStory')
            : view.afterReveal === 'leaderboard'
            ? t('host.reveal.toLeaderboard')
            : view.afterReveal === 'finale'
              ? t('host.reveal.toFinale')
              : t('host.reveal.toNextQuestion')}
        </button>
      )}
    </div>
  );
}

// The correct options in one list, the wrong ones in a second list below it.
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
    <>
      {list(true)}
      {list(false)}
    </>
  );
}
