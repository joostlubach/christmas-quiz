import { ReactNode } from 'react';
import { HostQuestionView } from '../types';
import { isCorrectOption } from '../scoring';
import { AnswerOption } from './AnswerOption';
import { BigNumber } from './BigNumber';
import { FamilyTree } from './FamilyTree';
import { PriceList } from './PriceList';
import { RouteList } from './RouteList';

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
    case 'top_five':
      return null;
    case 'number_guess':
      return <BigNumber value={question.correctNumber ?? 0} />;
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
