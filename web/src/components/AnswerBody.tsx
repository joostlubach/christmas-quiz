import { HostAnswer, HostQuestionView } from '../types';
import { AnswerOption } from './AnswerOption';
import { BigNumber } from './BigNumber';
import { FamilyTree } from './FamilyTree';
import { isCorrectOption } from '../scoring';
import { PriceMap } from './PriceMap';
import { PriceList } from './PriceList';
import { markTie, NO_TIE } from '../familyTree';
import { formatPrice } from '../priceMap';
import { formatSeconds } from '../stopClock';
import { PourResult } from './PourResult';
import { SwipeResult } from './SwipeResult';
import { RouteList } from './RouteList';
import { scoreRoute } from '../routeBuild';

// An answer drawn the way it was given, marked right or wrong where it can be.
export function AnswerBody({
  question,
  answer,
  large,
}: {
  question: HostQuestionView;
  answer: HostAnswer;
  // For the big screen.
  large?: boolean;
}) {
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
    case 'stop_clock':
      return <BigNumber value={formatSeconds(answer.value)} />;
    case 'pour':
      return (
        <PourResult
          ingredients={question.ingredients}
          poured={answer.selection ?? []}
          recipe={question.recipe}
          glassMl={question.glassMl}
        />
      );
    case 'swipe':
      return (
        <SwipeResult
          cards={question.cards}
          sides={question.sides}
          swipes={answer.selection ?? []}
          correctSides={question.correctSides ?? []}
        />
      );
    // Have their own screens.
    case 'taboo':
    case 'top_five':
      return null;
    case 'route_build': {
      const route = answer.selection ?? [];
      const routes = question.routes ?? [];
      return <RouteList steps={question.steps} route={route} marks={scoreRoute(route, routes).marks} />;
    }
  }
}
