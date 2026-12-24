import { useEffect, useRef, useState } from 'react';
import { HamLine, MultiSelectAnswer, Point, QuestionInput, SketchAnswer, TextAnswer, TextsAnswer, PinAnswer, TraceAnswer, FloorsAnswer } from '../../types';
import { audio } from '../../audio';
import {
  countCorrectFloors,
  countCorrectGroupings,
  countCorrectMenuPicks,
  countCorrectPlacements,
  isCorrectOption,
  mapDistanceKm,
  rankOptions,
  scoreRank,
  scoreCount,
  scoreDistance,
  scoreForAnswer,
  scoreEstimate,
  scoreHamCut,
  scoreSketch,
  scoreTraceMarks,
  totalPlacements,
} from '../../scoring';
import { Countdown } from '../../components/Countdown';
import { Shape } from '../../components/Shape';
import { MenuOrderBoard } from '../../components/MenuOrderBoard';
import { DragCanvas, dragSoundPropsFor } from '../../components/DragCanvas';
import { PodiumOrder } from '../../components/PodiumOrder';
import { HamCutBoard } from '../../components/HamCutBoard';
import { MultiSelectBoard } from '../../components/MultiSelectBoard';
import { RankOrderBoard } from '../../components/RankOrderBoard';
import { FamilyTree } from '../../components/FamilyTree';
import { FamilyTreeBoard } from '../../components/FamilyTreeBoard';
import { babyNames, correctTies, countRightTies, markTie } from '../../familyTree';
import { PriceMapBoard } from '../../components/PriceMapBoard';
import { PriceMap } from '../../components/PriceMap';
import { PriceList } from '../../components/PriceList';
import { countCorrectPrices, formatPrice, priceOptions } from '../../priceMap';
import { TraceMarksBoard } from '../../components/TraceMarksBoard';
import { TravelMapBoard } from '../../components/TravelMapBoard';
import { SketchBoard } from '../../components/SketchBoard';
import { formatEuro, MoneyVaseBoard } from '../../components/MoneyVase';
import { MapPinBoard } from '../../components/MapPinBoard';
import { PinMap } from '../../components/PinMap';
import { QuestionText } from '../../components/QuestionText';
import { OpenAnswerBoard } from '../../components/OpenAnswerBoard';
import { MultiTextBoard } from '../../components/MultiTextBoard';
import { PhotoFloorsBoard } from '../../components/PhotoFloorsBoard';
import { matchAnswers, scoreHitList } from '../../openAnswer';
import { multiSelectTotal, scoreMultiSelect } from '../../multiSelect';
import { scoreNumberGuess } from '../../numberGuess';
import { scoreRoute } from '../../routeBuild';
import { CoffinBoard } from '../../components/CoffinBoard';
import { NumberGuessBoard } from '../../components/NumberGuessBoard';
import { RouteBuildBoard } from '../../components/RouteBuildBoard';

type Answer = number | string[][] | SketchAnswer | HamLine | MultiSelectAnswer | TraceAnswer | TextAnswer | TextsAnswer | PinAnswer | FloorsAnswer | null;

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
  // open_answer has no right answer until the host types it in, so the questions page just shows what was typed.
  const [typedAnswer, setTypedAnswer] = useState<string | null>(null);
  const resultRef = useRef<TryResult | null>(null);
  const partialCredit =
    question.type === 'podium_order' ||
    question.type === 'travel_map' ||
    question.type === 'money_vase' ||
    question.type === 'map_pin' ||
    question.type === 'situation_sketch' ||
    question.type === 'ham_cut' ||
    question.type === 'multi_select' ||
    question.type === 'price_map' ||
    question.type === 'menu_order' ||
    question.type === 'multi_text' ||
    question.type === 'trace_marks' ||
    question.type === 'photo_floors' ||
    question.type === 'family_tree' ||
    question.type === 'route_build';
  const isPercent = question.type === 'ham_cut' || question.type === 'trace_marks' || question.type === 'situation_sketch';

  const correctValue =
    question.type === 'multiple_choice'
      ? [question.correctIndex].flat()[0]
      : question.type === 'drag_count'
      ? question.correctCount
      : question.type === 'ham_cut' || question.type === 'trace_marks' || question.type === 'situation_sketch'
      ? 100
      : question.type === 'multi_select'
      ? multiSelectTotal(question)
      : question.type === 'number_guess'
      ? question.correctNumber
      : question.type === 'route_build'
      ? Math.max(...question.routes.map((route) => route.length))
      : question.type === 'family_tree'
      ? correctTies(question.families).length * 2
      : question.type === 'rank_order'
      ? question.items.length
      : question.type === 'price_map'
      ? question.hotels.length
      : question.type === 'menu_order'
      ? question.menu.length
      : question.type === 'open_answer'
      ? 1
      : question.type === 'multi_text'
      ? question.boxes
      : question.type === 'photo_floors'
      ? question.photos.length
      : question.type === 'travel_map'
      ? totalPlacements(question.correctGroups)
      : question.type === 'money_vase'
      ? question.correctCents
      : question.type === 'map_pin'
      ? 0
      : totalPlacements(question.correctOrder);

  const [travelPeople] = useState(() =>
    question.type === 'travel_map' ? question.correctGroups.flat().sort() : [],
  );
  const [pin, setPin] = useState<Point | null>(null);
  const [rankOrder, setRankOrder] = useState<number[]>([]);
  const [ties, setTies] = useState<number[]>([]);
  const [pricePicks, setPricePicks] = useState<number[]>([]);
  const [photoUrls] = useState(() => (question.type === 'photo_floors' ? question.photos.map((p) => p.imageUrl) : []));
  const [podiumGroups] = useState(() =>
    question.type === 'podium_order' ? question.correctOrder.map((group) => [...group].sort()) : [],
  );

  const finish = (answer: Answer) => {
    if (resultRef.current) return;
    if (answer && typeof answer === 'object' && 'text' in answer) setTypedAnswer(answer.text);
    const elapsedMs = Date.now() - startedAt;
    let value: number | null;
    let hitShare: number | null = null;
    if (Array.isArray(answer) && question.type === 'podium_order') {
      value = countCorrectPlacements(answer, question.correctOrder);
    } else if (Array.isArray(answer) && question.type === 'travel_map') {
      value = countCorrectGroupings(answer, question.correctGroups);
    } else if (answer && !Array.isArray(answer) && typeof answer === 'object' && 'p1' in answer && question.type === 'ham_cut') {
      value = scoreHamCut(answer, question.rows);
    } else if (answer && !Array.isArray(answer) && typeof answer === 'object' && 'strokes' in answer && question.type === 'trace_marks') {
      value = scoreTraceMarks(answer.strokes, question.marks, question.aspectRatio);
    } else if (answer && !Array.isArray(answer) && typeof answer === 'object' && 'selected' in answer && question.type === 'multi_select') {
      const scored = scoreMultiSelect(question, answer.selected);
      value = scored.value;
      hitShare = scored.share;
    } else if (answer && !Array.isArray(answer) && typeof answer === 'object' && 'selected' in answer && question.type === 'route_build') {
      const scored = scoreRoute(answer.selected, question.routes);
      value = scored.exact;
      hitShare = scored.share;
    } else if (typeof answer === 'number' && question.type === 'number_guess') {
      value = answer;
      hitShare = scoreNumberGuess(answer, question.correctNumber, question.maxOff);
    } else if (answer && !Array.isArray(answer) && typeof answer === 'object' && 'selected' in answer && question.type === 'family_tree') {
      setTies(answer.selected);
      value = countRightTies(answer.selected, question.families);
    } else if (answer && !Array.isArray(answer) && typeof answer === 'object' && 'selected' in answer && question.type === 'price_map') {
      setPricePicks(answer.selected);
      value = countCorrectPrices(answer.selected, question.hotels);
    } else if (answer && !Array.isArray(answer) && typeof answer === 'object' && 'selected' in answer && question.type === 'rank_order') {
      setRankOrder(answer.selected);
      const scored = scoreRank(answer.selected, question.items);
      value = scored.exact;
      hitShare = scored.share;
    } else if (answer && !Array.isArray(answer) && typeof answer === 'object' && 'selected' in answer && question.type === 'menu_order') {
      value = countCorrectMenuPicks(answer.selected, question.menu, question.correctIndexes);
    } else if (answer && !Array.isArray(answer) && typeof answer === 'object' && 'texts' in answer && question.type === 'multi_text') {
      const matched = matchAnswers(answer.texts.slice(0, question.boxes), question.correctAnswers);
      value = matched.length;
      hitShare = scoreHitList(matched, question.correctAnswers.length, question.boxes);
    } else if (answer && !Array.isArray(answer) && typeof answer === 'object' && 'floors' in answer && question.type === 'photo_floors') {
      value = countCorrectFloors(answer.floors, question.photos);
    } else if (answer && !Array.isArray(answer) && typeof answer === 'object' && 'placements' in answer && question.type === 'situation_sketch') {
      value = scoreSketch(
        answer.placements,
        question.correctPlacements,
        (question.aspectRatio * question.zoom.width) / question.zoom.height,
      );
    } else if (answer && !Array.isArray(answer) && typeof answer === 'object' && 'pin' in answer && question.type === 'map_pin') {
      setPin(answer.pin);
      const km = mapDistanceKm(answer.pin, question.answer, question.aspectRatio, question.mapWidthKm);
      value = Math.round(km);
      hitShare = scoreDistance(km, question.fullPointsKm, question.zeroPointsKm);
    } else {
      value = answer as number | null;
    }
    // money_vase keeps the guessed cents as `value` but scores by closeness.
    const closeness =
      question.type === 'money_vase'
        ? scoreEstimate(value ?? 0, question.correctCents)
        : question.type === 'drag_count' && value !== null
        ? scoreCount(value, question.correctCount, question.nearMisses) * 100
        : hitShare !== null
        ? hitShare * 100
        : null;
    const correct =
      question.type === 'map_pin'
        ? value !== null && value <= question.fullPointsKm
        : question.type === 'drag_count' || question.type === 'multi_text'
        ? value === correctValue
        : closeness !== null
        ? value !== null && closeness >= 98
        : question.type === 'ham_cut'
        ? (value ?? 0) >= 95
        : question.type === 'trace_marks' || question.type === 'situation_sketch'
        ? (value ?? 0) >= 80
        : question.type === 'multiple_choice'
        ? value !== null && isCorrectOption(question.correctIndex, value)
        : value === correctValue;
    // Mirrors the server: podium_order/situation_sketch/ham_cut get partial credit.
    const points =
      closeness !== null
        ? Math.round((question.points * closeness) / 100)
        : partialCredit
        ? Math.round((question.points * (value ?? 0)) / correctValue)
        : question.points;
    const next: TryResult = {
      value,
      elapsedMs,
      correct,
      pointsAwarded:
        (correct || partialCredit || closeness !== null) && points > 0
          ? // Like the server: no speed bonus when the photos set the pace.
            question.type === 'photo_floors'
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
        question.type === 'open_answer' ? (
          <div>
            <h2 className="title">“{typedAnswer || '…'}”</h2>
            <p className="subtitle">Open question: scored live when the host types the right answer.</p>
          </div>
        ) : question.type === 'map_pin' && result.value !== null ? (
          <div className="travel-board">
            <h2 className="title">{resultTitle(result)}</h2>
            <p className="subtitle">
              {result.value} km off · +{result.pointsAwarded} points
            </p>
            <PinMap
              mapUrl={question.mapUrl}
              aspectRatio={question.aspectRatio}
              pins={pin ? [{ key: 'me', avatar: TRY_AVATAR, ...pin }] : []}
              answer={question.answer}
            />
          </div>
        ) : question.type === 'price_map' && result.value !== null ? (
          <div className="travel-board">
            <h2 className="title">{resultTitle(result)}</h2>
            <p className="subtitle">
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
        ) : question.type === 'family_tree' && result.value !== null ? (
          <div className="family-board">
            <h2 className="title">{resultTitle(result)}</h2>
            <p className="subtitle">
              {result.value} / {correctValue} right · +{result.pointsAwarded} points
            </p>
            <FamilyTree
              families={question.families}
              babies={babyNames(question.families)}
              ties={ties}
              marks={correctTies(question.families).map((right, b) => markTie(ties[b], right))}
            />
            <h2 className="subtitle">The right answer</h2>
            <FamilyTree
              families={question.families}
              babies={babyNames(question.families)}
              ties={correctTies(question.families)}
            />
          </div>
        ) : question.type === 'rank_order' && result.value !== null ? (
          <div className="multi-select-board">
            <h2 className="title">{resultTitle(result)}</h2>
            <p className="subtitle">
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
        ) : question.type === 'money_vase' && result.value !== null ? (
          <div>
            <h2 className="title">{resultTitle(result)}</h2>
            <p className="subtitle">
              You bet {formatEuro(result.value)} · correct was {formatEuro(question.correctCents)} · +{result.pointsAwarded}{' '}
              points
            </p>
          </div>
        ) : (
          <ResultBanner result={result} correctValue={correctValue} partialCredit={partialCredit} isPercent={isPercent} />
        )
      ) : (
        <Countdown
          startedAt={startedAt}
          timeLimitSec={question.timeLimitSec}
          onExpire={question.type === 'multiple_choice' ? () => finish(null) : undefined}
          floating
        />
      )}

      {!result && question.type === 'open_answer' && (
        <OpenAnswerBoard startedAt={startedAt} timeLimitSec={question.timeLimitSec} onSubmit={(text) => finish({ text })} />
      )}

      {!result && question.type === 'multi_text' && (
        <MultiTextBoard
          boxes={question.boxes}
          startedAt={startedAt}
          timeLimitSec={question.timeLimitSec}
          onSubmit={(texts) => finish({ texts })}
        />
      )}

      {!result && question.type === 'menu_order' && (
        <MenuOrderBoard
          menu={question.menu}
          startedAt={startedAt}
          timeLimitSec={question.timeLimitSec}
          onSubmit={(selected) => finish({ selected })}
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

      {!result && question.type === 'drag_count' && (
        <DragCanvas
          dragLabel={question.dragLabel}
          {...dragSoundPropsFor(question.dragLabel)}
          startedAt={startedAt}
          timeLimitSec={question.timeLimitSec}
          onSubmit={finish}
        />
      )}

      {!result && question.type === 'podium_order' && (
        <PodiumOrder
          groups={podiumGroups}
          groupLabels={question.groupLabels}
          startedAt={startedAt}
          timeLimitSec={question.timeLimitSec}
          onSubmit={finish}
        />
      )}

      {!result && question.type === 'money_vase' && (
        <MoneyVaseBoard
          denominations={question.denominations}
          startedAt={startedAt}
          timeLimitSec={question.timeLimitSec}
          onSubmit={finish}
        />
      )}

      {!result && question.type === 'map_pin' && (
        <MapPinBoard
          mapUrl={question.mapUrl}
          aspectRatio={question.aspectRatio}
          avatar={TRY_AVATAR}
          startedAt={startedAt}
          timeLimitSec={question.timeLimitSec}
          onSubmit={(pin) => finish({ pin })}
        />
      )}

      {!result && question.type === 'travel_map' && (
        <TravelMapBoard
          mapUrl={question.mapUrl}
          aspectRatio={question.aspectRatio}
          landmarks={question.landmarks}
          stops={question.stops}
          people={travelPeople}
          startedAt={startedAt}
          timeLimitSec={question.timeLimitSec}
          onSubmit={finish}
        />
      )}

      {!result && question.type === 'situation_sketch' && (
        <SketchBoard
          mapUrl={question.mapUrl}
          aspectRatio={question.aspectRatio}
          zoom={question.zoom}
          pieces={question.pieces}
          startedAt={startedAt}
          timeLimitSec={question.timeLimitSec}
          onSubmit={(placements) => finish({ placements })}
        />
      )}

      {!result && question.type === 'ham_cut' && (
        <HamCutBoard
          imageUrl={question.imageUrl}
          startedAt={startedAt}
          timeLimitSec={question.timeLimitSec}
          onSubmit={finish}
        />
      )}

      {!result && question.type === 'multi_select' && question.look === 'coffin' && (
        <CoffinBoard
          options={question.options}
          startedAt={startedAt}
          timeLimitSec={question.timeLimitSec}
          onSubmit={(selected) => finish({ selected })}
        />
      )}

      {!result && question.type === 'number_guess' && (
        <NumberGuessBoard startedAt={startedAt} timeLimitSec={question.timeLimitSec} onSubmit={finish} />
      )}

      {!result && question.type === 'family_tree' && (
        <FamilyTreeBoard
          families={question.families}
          babies={babyNames(question.families)}
          startedAt={startedAt}
          timeLimitSec={question.timeLimitSec}
          onSubmit={(selected) => finish({ selected })}
        />
      )}

      {!result && question.type === 'route_build' && (
        <RouteBuildBoard
          steps={question.steps}
          startedAt={startedAt}
          timeLimitSec={question.timeLimitSec}
          onSubmit={(selected) => finish({ selected })}
        />
      )}

      {!result && question.type === 'multi_select' && question.look !== 'coffin' && (
        <MultiSelectBoard
          options={question.options}
          startedAt={startedAt}
          timeLimitSec={question.timeLimitSec}
          onSubmit={(selected) => finish({ selected })}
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
          onSubmit={(selected) => finish({ selected })}
        />
      )}

      {!result && question.type === 'rank_order' && (
        <RankOrderBoard
          options={rankOptions(question.items)}
          topLabel={question.topLabel}
          bottomLabel={question.bottomLabel}
          startedAt={startedAt}
          timeLimitSec={question.timeLimitSec}
          onSubmit={(selected) => finish({ selected })}
        />
      )}

      {!result && question.type === 'photo_floors' && (
        <PhotoFloorsBoard
          floors={question.floors}
          photoUrls={photoUrls}
          photoTimeSec={question.photoTimeSec}
          startedAt={startedAt}
          timeLimitSec={question.timeLimitSec}
          onSubmit={(floors) => finish({ floors })}
        />
      )}

      {!result && question.type === 'trace_marks' && (
        <TraceMarksBoard
          imageUrl={question.imageUrl}
          aspectRatio={question.aspectRatio}
          startedAt={startedAt}
          timeLimitSec={question.timeLimitSec}
          onSubmit={(strokes) => finish({ strokes })}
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

const TRY_AVATAR = 'joost';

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
  isPercent,
}: {
  result: TryResult;
  correctValue: number;
  partialCredit: boolean;
  isPercent: boolean;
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
      <p className="subtitle">
        {isPercent
          ? `${result.value}% · +${result.pointsAwarded} points`
          : partialCredit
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
