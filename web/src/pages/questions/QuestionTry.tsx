import { useEffect, useRef, useState } from 'react';
import { QuestionInput } from '../../types';
import {
  isCorrectOption,
  rankOptions,
  scoreRank,
  scoreForAnswer,
} from '../../scoring';
import { Countdown } from '../../components/Countdown';
import { Shape } from '../../components/Shape';
import { MultiSelectBoard } from '../../components/MultiSelectBoard';
import { RankOrderBoard } from '../../components/RankOrderBoard';
import { FamilyTree } from '../../components/FamilyTree';
import { FamilyTreeBoard } from '../../components/FamilyTreeBoard';
import { correctSelection, countRightPlacements, familyNames, markPlacement, toPlacement } from '../../familyTree';
import { PriceMapBoard } from '../../components/PriceMapBoard';
import { PriceMap } from '../../components/PriceMap';
import { PriceList } from '../../components/PriceList';
import { countCorrectPrices, formatPrice, priceOptions } from '../../priceMap';
import { QuestionText } from '../../components/QuestionText';
import { multiSelectTotal, scoreMultiSelect } from '../../multiSelect';
import { scoreNumberGuess } from '../../numberGuess';
import { scoreRoute } from '../../routeBuild';
import { CoffinBoard } from '../../components/CoffinBoard';
import { NumberGuessBoard } from '../../components/NumberGuessBoard';
import { RouteBuildBoard } from '../../components/RouteBuildBoard';
import { PourBoard } from '../../components/PourBoard';
import { StopClockBoard } from '../../components/StopClockBoard';
import { SwipeBoard } from '../../components/SwipeBoard';
import { PourResult } from '../../components/PourResult';
import { SwipeResult } from '../../components/SwipeResult';
import { scorePour } from '../../pour';
import { formatSeconds, scoreStopClock } from '../../stopClock';

type Answer = number | number[] | null;

export function QuestionTry({
  question,
  index,
  total,
  onResult,
  onNext,
}: {
  question: QuestionInput;
  index: number;
  total: number;
  onResult: (result: TryResult) => void;
  onNext?: () => void;
}) {
  const [startedAt] = useState(() => Date.now());
  const [result, setResult] = useState<TryResult | null>(null);
  const resultRef = useRef<TryResult | null>(null);
  const partialCredit =
    question.type === 'multi_select' ||
    question.type === 'price_map' ||
    question.type === 'family_tree' ||
    question.type === 'route_build';

  const correctValue =
    question.type === 'multiple_choice'
      ? [question.correctIndex].flat()[0]
      : question.type === 'multi_select'
      ? multiSelectTotal(question)
      : question.type === 'number_guess'
      ? question.correctNumber
      : question.type === 'route_build'
      ? Math.max(...question.routes.map((route) => route.length))
      : question.type === 'family_tree'
      ? correctSelection(question.families).length
      : question.type === 'rank_order'
      ? question.items.length
      : question.type === 'stop_clock'
      ? question.targetSec * 1000
      : question.type === 'pour'
      ? 100
      : question.type === 'swipe'
      ? question.cards.length
      : question.hotels.length;

  const [rankOrder, setRankOrder] = useState<number[]>([]);
  const [given, setGiven] = useState<number[]>([]);
  const [placed, setPlaced] = useState<number[]>([]);
  const [pricePicks, setPricePicks] = useState<number[]>([]);

  const finish = (answer: Answer) => {
    if (resultRef.current) return;
    const elapsedMs = Date.now() - startedAt;
    let value: number | null;
    let hitShare: number | null = null;
    if (Array.isArray(answer) && question.type === 'multi_select') {
      const scored = scoreMultiSelect(question, answer);
      value = scored.value;
      hitShare = scored.share;
    } else if (Array.isArray(answer) && question.type === 'route_build') {
      const scored = scoreRoute(answer, question.routes);
      value = scored.exact;
      hitShare = scored.share;
    } else if (typeof answer === 'number' && question.type === 'stop_clock') {
      value = answer;
      hitShare = scoreStopClock(answer, question).share;
    } else if (Array.isArray(answer) && question.type === 'pour') {
      setGiven(answer);
      hitShare = scorePour(answer, question.ingredients.map(({ ml }) => ml)).share;
      value = Math.round(hitShare * 100);
    } else if (Array.isArray(answer) && question.type === 'swipe') {
      setGiven(answer);
      value = question.cards.filter(({ side }, i) => answer[i] === side).length;
      hitShare = value / question.cards.length;
    } else if (typeof answer === 'number' && question.type === 'number_guess') {
      value = answer;
      hitShare = scoreNumberGuess(answer, question.correctNumber, question.maxOff);
    } else if (Array.isArray(answer) && question.type === 'family_tree') {
      setPlaced(answer);
      value = countRightPlacements(answer, question.families);
    } else if (Array.isArray(answer) && question.type === 'price_map') {
      setPricePicks(answer);
      value = countCorrectPrices(answer, question.hotels);
    } else if (Array.isArray(answer) && question.type === 'rank_order') {
      setRankOrder(answer);
      const scored = scoreRank(answer, question.items);
      value = scored.exact;
      hitShare = scored.share;
    } else {
      value = answer as number | null;
    }
    const correct =
      hitShare !== null
        ? hitShare >= 0.98
        : question.type === 'multiple_choice'
        ? value !== null && isCorrectOption(question.correctIndex, value)
        : value === correctValue;
    const points =
      hitShare !== null
        ? Math.round(question.points * hitShare)
        : partialCredit
        ? Math.round((question.points * (value ?? 0)) / correctValue)
        : question.points;
    const next: TryResult = {
      value,
      elapsedMs,
      correct,
      pointsAwarded:
        (correct || partialCredit || hitShare !== null) && points > 0
          ? question.type === 'stop_clock'
            ? points
            : scoreForAnswer(points, question.timeLimitSec, elapsedMs)
          : 0,
    };
    resultRef.current = next;
    setResult(next);
    onResult(next);
  };

  useEffect(() => {
    if (question.type !== 'multiple_choice') return;
    const onKey = (e: KeyboardEvent) => {
      const n = Number(e.key);
      if (n >= 1 && n <= question.options.length) finish(n - 1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  return (
    <div className="page">
      <div className="hint">
        Question {index + 1} / {total} · {question.title} · {question.points} pts · {question.timeLimitSec}s
      </div>
      <h1 className="question-text"><QuestionText text={('playerText' in question && question.playerText) || question.text} /></h1>
      {!result && question.type === 'multiple_choice' && question.imageUrl && (
        <img className="question-image" src={question.imageUrl} alt="" />
      )}
      {result ? (
        question.type === 'price_map' && result.value !== null ? (
          <div className="travel-board">
            <h2 className="title">{resultTitle(result)}</h2>
            <p className="subtitle label">
              {result.value} / {question.hotels.length} right · +{result.pointsAwarded} points
            </p>
            <PriceMap
              mapUrl={question.mapUrl}
              aspectRatio={question.aspectRatio}
              hotels={question.hotels}
              prices={question.hotels.map((_, h) => priceOptions(question.hotels)[pricePicks[h]] ?? null)}
              marks={question.hotels.map((hotel, h) => {
                const picked = priceOptions(question.hotels)[pricePicks[h]];
                return picked === undefined ? null : picked === hotel.price ? 'right' : 'wrong';
              })}
            />
            <PriceList
              hotels={question.hotels}
              prices={question.hotels.map((hotel) => hotel.price)}
              extras={question.hotels.map((hotel, h) => {
                const picked = priceOptions(question.hotels)[pricePicks[h]];
                return picked === undefined ? '–' : `${formatPrice(picked)} ${picked === hotel.price ? '✅' : '❌'}`;
              })}
            />
          </div>
        ) : (question.type === 'stop_clock' || question.type === 'pour' || question.type === 'swipe') &&
          result.value !== null ? (
          <div className="multi-select-board">
            <h2 className="title">{resultTitle(result)}</h2>
            <p className="subtitle label">
              {question.type === 'stop_clock' && `${formatSeconds(result.value)} · `}+{result.pointsAwarded} points
            </p>
            {question.type === 'pour' && (
              <PourResult
                ingredients={question.ingredients}
                poured={given}
                recipe={question.ingredients.map(({ ml }) => ml)}
                glassMl={question.glassMl}
              />
            )}
            {question.type === 'swipe' && (
              <SwipeResult
                cards={question.cards.map(({ name }) => name)}
                sides={question.sides}
                swipes={given}
                correctSides={question.cards.map(({ side }) => side)}
              />
            )}
          </div>
        ) : question.type === 'family_tree' && result.value !== null ? (
          <div className="family-board">
            <h2 className="title">{resultTitle(result)}</h2>
            <p className="subtitle label">
              {result.value} / {correctValue} right · +{result.pointsAwarded} points
            </p>
            <FamilyTree
              names={familyNames(question.families)}
              placement={toPlacement(placed, familyNames(question.families))}
              marks={markPlacement(
                toPlacement(placed, familyNames(question.families)),
                toPlacement(correctSelection(question.families), familyNames(question.families)),
              )}
            />
            <h2 className="subtitle label">The right answer</h2>
            <FamilyTree
              names={familyNames(question.families)}
              placement={toPlacement(correctSelection(question.families), familyNames(question.families))}
            />
          </div>
        ) : question.type === 'rank_order' && result.value !== null ? (
          <div className="multi-select-board">
            <h2 className="title">{resultTitle(result)}</h2>
            <p className="subtitle label">
              {result.value} / {question.items.length} spot on · +{result.pointsAwarded} points
            </p>
            <ol className="tally-list">
              {question.items.map((item, place) => {
                const mine = rankOrder.findIndex((i) => rankOptions(question.items)[i] === item.label);
                const off = mine === -1 ? Infinity : Math.abs(mine - place);
                return (
                  <li key={item.label} className={off === 0 ? 'correct' : off === 1 ? '' : 'dimmed'}>
                    <div className="tally-row">
                      <span>
                        {place + 1}. {item.label}
                        {item.detail ? ` · ${item.detail}` : ''}
                      </span>
                      <span>
                        {mine === -1 ? '–' : `you: ${mine + 1}`} {off === 0 ? '✅' : off === 1 ? '👌' : '❌'}
                      </span>
                    </div>
                  </li>
                );
              })}
            </ol>
          </div>
        ) : (
          <ResultBanner result={result} correctValue={correctValue} partialCredit={partialCredit} />
        )
      ) : question.type === 'stop_clock' ? null : (
        <Countdown
          startedAt={startedAt}
          timeLimitSec={question.timeLimitSec}
          onExpire={question.type === 'multiple_choice' ? () => finish(null) : undefined}
          floating
        />
      )}

      {!result && question.type === 'multiple_choice' && (
        <div className="option-grid">
          {question.options.map((text, i) => (
            <button
              key={i}
              className={optionClass(i, question.correctIndex, result)}
              disabled={Boolean(result)}
              onClick={() => finish(i)}
            >
              <Shape index={i} />
              <span style={{ flex: 1, textAlign: 'left' }}>{text}</span>
              {result && (result as TryResult).value === i && <span>👈</span>}
            </button>
          ))}
        </div>
      )}

      {!result && question.type === 'multi_select' && question.look === 'coffin' && (
        <CoffinBoard
          options={question.options}
          startedAt={startedAt}
          timeLimitSec={question.timeLimitSec}
          onSubmit={finish}
        />
      )}

      {!result && question.type === 'stop_clock' && (
        <StopClockBoard startedAt={startedAt} timeLimitSec={question.timeLimitSec} onSubmit={finish} />
      )}

      {!result && question.type === 'pour' && (
        <PourBoard
          ingredients={question.ingredients}
          glassMl={question.glassMl}
          startedAt={startedAt}
          timeLimitSec={question.timeLimitSec}
          onSubmit={finish}
        />
      )}

      {!result && question.type === 'swipe' && (
        <SwipeBoard
          cards={question.cards.map(({ name }) => name)}
          sides={question.sides}
          startedAt={startedAt}
          timeLimitSec={question.timeLimitSec}
          onSubmit={finish}
        />
      )}

      {!result && question.type === 'number_guess' && (
        <NumberGuessBoard startedAt={startedAt} timeLimitSec={question.timeLimitSec} onSubmit={finish} />
      )}

      {!result && question.type === 'family_tree' && (
        <FamilyTreeBoard
          names={familyNames(question.families)}
          startedAt={startedAt}
          timeLimitSec={question.timeLimitSec}
          onSubmit={finish}
        />
      )}

      {!result && question.type === 'route_build' && (
        <RouteBuildBoard
          steps={question.steps}
          startedAt={startedAt}
          timeLimitSec={question.timeLimitSec}
          onSubmit={finish}
        />
      )}

      {!result && question.type === 'multi_select' && question.look !== 'coffin' && (
        <MultiSelectBoard
          options={question.options}
          startedAt={startedAt}
          timeLimitSec={question.timeLimitSec}
          onSubmit={finish}
        />
      )}

      {!result && question.type === 'price_map' && (
        <PriceMapBoard
          mapUrl={question.mapUrl}
          aspectRatio={question.aspectRatio}
          hotels={question.hotels}
          prices={priceOptions(question.hotels)}
          startedAt={startedAt}
          timeLimitSec={question.timeLimitSec}
          onSubmit={finish}
        />
      )}

      {!result && question.type === 'rank_order' && (
        <RankOrderBoard
          options={rankOptions(question.items)}
          topLabel={question.topLabel}
          bottomLabel={question.bottomLabel}
          startedAt={startedAt}
          timeLimitSec={question.timeLimitSec}
          onSubmit={finish}
        />
      )}

      {result && onNext && (
        <button className="btn btn-primary btn-lg" onClick={onNext}>
          Next question ▶
        </button>
      )}
    </div>
  );
}

export interface TryResult {
  value: number | null;
  elapsedMs: number;
  correct: boolean;
  pointsAwarded: number;
}

function ResultBanner({
  result,
  correctValue,
  partialCredit,
}: {
  result: TryResult;
  correctValue: number;
  partialCredit: boolean;
}) {
  const seconds = (result.elapsedMs / 1000).toFixed(1);
  if (result.value === null) {
    return <h2 className="title">Out of time! ⏰</h2>;
  }
  return (
    <div>
      <h2 className="title">
        {resultTitle(result)}
      </h2>
      <p className="subtitle label">
        {partialCredit
          ? `${result.value} / ${correctValue} placed right · +${result.pointsAwarded} points`
          : result.correct
          ? `+${result.pointsAwarded} points`
          : result.pointsAwarded > 0
          ? `+${result.pointsAwarded} points · correct was ${correctValue}`
          : `No points · correct was ${correctValue}`}{' '}
        · answered in {seconds}s
      </p>
    </div>
  );
}

function optionClass(i: number, correctIndex: number | number[], result: TryResult | null) {
  const classes = ['shape-btn', `shape-${i}`];
  if (result) classes.push(isCorrectOption(correctIndex, i) ? 'correct' : 'dimmed');
  return classes.join(' ');
}

function resultTitle(result: TryResult) {
  return result.correct ? 'Ho ho ho, correct! 🎉' : result.pointsAwarded > 0 ? 'Almost! 👌' : 'Lump of coal! 🪨';
}
