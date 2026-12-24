import { HostAnswer, HostQuestionView } from '../types';
import { AnswerOption } from './AnswerOption';
import { BigNumber } from './BigNumber';
import { FamilyTree } from './FamilyTree';
import { HamCutView } from './HamCutView';
import { MenuCard } from './MenuCard';
import { formatEuro, Vase } from './MoneyVase';
import { PinMap } from './PinMap';
import { PodiumStand } from './PodiumStand';
import { PhotoStrip } from './PhotoStrip';
import { SketchMap } from './SketchMap';
import { TraceMarksView } from './TraceMarksView';
import { TravelMap } from './TravelMap';
import { isCorrectOption } from '../scoring';
import { PriceMap } from './PriceMap';
import { PriceList } from './PriceList';
import { markTie, NO_TIE } from '../familyTree';
import { formatPrice } from '../priceMap';
import { RouteList } from './RouteList';
import { scoreRoute } from '../routeBuild';
import { t } from '../texts';

// An answer drawn the way it was given, marked right or wrong where it can be.
export function AnswerBody({
  question,
  answer,
  avatar,
  large,
}: {
  question: HostQuestionView;
  answer: HostAnswer;
  avatar: string;
  // For the big screen.
  large?: boolean;
}) {
  const { detail } = answer;

  switch (question.type) {
    case 'multiple_choice':
      return (
        <div className="option-grid">
          {question.options.map((text, i) => (
            <AnswerOption
              key={i}
              index={i}
              text={text}
              revealed
              picked={answer.value === i}
              isCorrect={question.correctIndex !== undefined && isCorrectOption(question.correctIndex, i)}
            />
          ))}
        </div>
      );
    case 'multi_select':
      return (
        <ol className="tally-list">
          {question.options.map((text, i) => {
            const ticked = !!answer.selection?.includes(i);
            const right = ticked === !!question.correctIndexes?.includes(i);
            return (
              <li key={i} className={right ? 'correct' : 'dimmed'}>
                <div className="tally-row">
                  <span>
                    {ticked ? '☑️' : '⬜'} {text}
                  </span>
                  <span>{right ? '✅' : '❌'}</span>
                </div>
              </li>
            );
          })}
        </ol>
      );
    case 'price_map': {
      const picked = question.hotels.map((_, h) => question.prices[answer.selection?.[h] ?? -1] ?? null);
      const marks = picked.map((p, h) => (p === null ? null : p === question.correctPrices?.[h] ? 'right' : 'wrong'));
      return (
        <div className="price-reveal">
          <PriceMap
            mapUrl={question.mapUrl}
            aspectRatio={question.aspectRatio}
            hotels={question.hotels}
            prices={picked}
            marks={marks}
            large={large}
          />
          <PriceList
            hotels={question.hotels}
            prices={question.correctPrices ?? []}
            extras={picked.map((p, h) => (p === null ? '–' : `${formatPrice(p)} ${marks[h] === 'right' ? '✅' : '❌'}`))}
            marks={marks}
          />
        </div>
      );
    }
    case 'rank_order':
      return (
        <ol className="tally-list">
          {(answer.selection ?? []).map((i, place) => {
            const label = question.options[i];
            const right = question.items?.findIndex((item) => item.label === label);
            const off = right === undefined || right === -1 ? Infinity : Math.abs(right - place);
            return (
              <li key={i} className={off === 0 ? 'correct' : off === 1 ? '' : 'dimmed'}>
                <div className="tally-row">
                  <span>
                    {place + 1}. {label}
                  </span>
                  <span>{off === 0 ? '✅' : off === 1 ? '👌' : '❌'}</span>
                </div>
              </li>
            );
          })}
        </ol>
      );
    case 'photo_floors':
      return (
        <PhotoStrip
          photoUrls={question.photoUrls}
          captions={question.photoUrls.map((_, i) => question.floors[answer.selection?.[i] ?? -1] ?? t('host.reveal.noAnswer'))}
          marks={question.photoUrls.map((_, i) =>
            answer.selection?.[i] === question.correctFloors?.[i] ? 'correct' : 'wrong',
          )}
        />
      );
    case 'menu_order':
      return <MenuCard menu={question.menu} selected={answer.selection} correctIndexes={question.correctIndexes} wide />;
    case 'open_answer':
    case 'multi_text':
      return (
        <div className="featured-answer small">
          <div className="featured-answer-text">“{answer.text || t('host.reveal.noAnswer')}”</div>
        </div>
      );
    case 'drag_count':
      return <BigNumber value={answer.value} correct={question.correctCount} />;
    case 'number_guess':
      return <BigNumber value={answer.value} correct={question.correctNumber} />;
    case 'family_tree': {
      const ties = question.babies.map((_, b) => answer.selection?.[b] ?? NO_TIE);
      return (
        <FamilyTree
          families={question.families}
          babies={question.babies}
          ties={ties}
          marks={ties.map((given, b) => markTie(given, question.correctTies?.[b] ?? NO_TIE))}
          large={large}
        />
      );
    }
    case 'route_build': {
      const route = answer.selection ?? [];
      const routes = question.routes ?? [];
      return <RouteList steps={question.steps} route={route} rightRoute={routes[scoreRoute(route, routes).best]} />;
    }
    case 'money_vase':
      return (
        <>
          <Vase total={answer.value} large={large} />
          {question.correctCents !== undefined && (
            <p className="subtitle">{t('host.reveal.correctWas', { answer: formatEuro(question.correctCents) })}</p>
          )}
        </>
      );
    case 'map_pin':
      return (
        <>
          <PinMap
            mapUrl={question.mapUrl}
            aspectRatio={question.aspectRatio}
            pins={answer.point ? [{ key: 'player', avatar, ...answer.point }] : []}
            answer={question.answer}
            large={large}
          />
          <p className="subtitle">{t('host.reveal.kmOff', { km: answer.value })}</p>
        </>
      );
    case 'travel_map':
      return (
        <TravelMap
          mapUrl={question.mapUrl}
          aspectRatio={question.aspectRatio}
          landmarks={question.landmarks}
          stops={question.stops}
          groups={detail?.order ?? question.stops.map(() => [])}
          large={large}
        />
      );
    case 'podium_order':
      return (
        <div className="podium-order">
          {question.groupLabels.map((label, g) => (
            <div key={g} className="podium-order-group">
              <div className="hint">{label}</div>
              <PodiumStand order={detail?.order?.[g] ?? []} groupIndex={g} />
            </div>
          ))}
        </div>
      );
    case 'situation_sketch':
      return (
        <SketchMap
          mapUrl={question.mapUrl}
          aspectRatio={question.aspectRatio}
          zoom={question.zoom}
          pieces={question.pieces}
          placements={detail?.placements}
          large={large}
          showLabels
        />
      );
    case 'ham_cut':
      return (
        <>
          <HamCutView imageUrl={question.imageUrl} line={detail?.line} />
          <p className="subtitle">{t('host.reveal.scorePercent', { score: answer.value })}</p>
        </>
      );
    case 'trace_marks':
      return (
        <>
          <div className="answer-side-by-side">
            <TraceMarksView imageUrl={question.imageUrl} aspectRatio={question.aspectRatio} strokes={detail?.strokes} />
            {question.revealImageUrl && (
              <TraceMarksView imageUrl={question.revealImageUrl} aspectRatio={question.aspectRatio} />
            )}
          </div>
          <p className="subtitle">{t('host.reveal.scorePercent', { score: answer.value })}</p>
        </>
      );
  }
}
