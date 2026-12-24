import { ReactNode } from 'react';
import { HostQuestionView } from '../types';
import { isCorrectOption } from '../scoring';
import { t } from '../texts';
import { AnswerOption } from './AnswerOption';
import { BigNumber } from './BigNumber';
import { FamilyTree } from './FamilyTree';
import { MenuCard } from './MenuCard';
import { Vase } from './MoneyVase';
import { PhotoStrip } from './PhotoStrip';
import { PinMap } from './PinMap';
import { PodiumStand } from './PodiumStand';
import { PriceList } from './PriceList';
import { RouteList } from './RouteList';
import { SketchMap } from './SketchMap';
import { TraceMarksView } from './TraceMarksView';
import { TravelMap } from './TravelMap';

// The right answer to a question, without anyone's answers or tallies.
export function RightAnswer({ question }: { question: HostQuestionView }) {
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
              isCorrect={question.correctIndex !== undefined && isCorrectOption(question.correctIndex, i)}
            />
          ))}
        </div>
      );
    case 'multi_select':
      return <AnswerList items={(question.correctIndexes ?? []).map((i) => question.options[i])} />;
    case 'multi_text':
      return <AnswerList items={question.correctAnswers ?? []} />;
    case 'rank_order':
      return (
        <AnswerList
          items={(question.items ?? []).map(
            (item, i) => `${i + 1}. ${item.label}${item.detail ? ` · ${item.detail}` : ''}`,
          )}
        />
      );
    case 'price_map':
      return <PriceList hotels={question.hotels} prices={question.correctPrices ?? []} />;
    case 'family_tree':
      return <FamilyTree families={question.families} babies={question.babies} ties={question.correctTies ?? []} />;
    case 'route_build':
      return (
        <>
          {question.routes?.map((route, r) => <RouteList key={r} steps={question.steps} route={route} />)}
        </>
      );
    case 'number_guess':
      return <BigNumber value={question.correctNumber ?? 0} />;
    case 'drag_count':
      return <BigNumber value={question.correctCount ?? 0} />;
    case 'open_answer':
      return (
        <div className="featured-answer small">
          <div className="featured-answer-text">
            {question.correctAnswer ? `“${question.correctAnswer}”` : t('host.reveal.nobodyScores')}
          </div>
        </div>
      );
    case 'menu_order':
      return <MenuCard menu={question.menu} correctIndexes={question.correctIndexes} wide />;
    case 'photo_floors':
      return (
        <PhotoStrip
          photoUrls={question.photoUrls}
          captions={question.photoUrls.map((_, i) => question.floors[question.correctFloors?.[i] ?? -1])}
        />
      );
    case 'money_vase':
      return <Vase total={question.correctCents ?? 0} />;
    case 'map_pin':
      return <PinMap mapUrl={question.mapUrl} aspectRatio={question.aspectRatio} pins={[]} answer={question.answer} />;
    case 'travel_map':
      return (
        <TravelMap
          mapUrl={question.mapUrl}
          aspectRatio={question.aspectRatio}
          landmarks={question.landmarks}
          stops={question.stops}
          groups={question.correctGroups}
        />
      );
    case 'podium_order':
      return (
        <div className="podium-order">
          {question.correctOrder?.map((group, g) => (
            <div key={g} className="podium-order-group">
              <div className="hint">{question.groupLabels[g]}</div>
              <PodiumStand order={group} groupIndex={g} />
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
          placements={question.correctPlacements}
          showLabels
        />
      );
    case 'ham_cut':
      return <p className="subtitle">{t('host.reveal.hamGoal')}</p>;
    case 'trace_marks':
      return question.revealImageUrl ? (
        <TraceMarksView imageUrl={question.revealImageUrl} aspectRatio={question.aspectRatio} />
      ) : null;
  }
}

function AnswerList({ items }: { items: ReactNode[] }) {
  return (
    <ol className="tally-list">
      {items.map((item, i) => (
        <li key={i}>{item}</li>
      ))}
    </ol>
  );
}
