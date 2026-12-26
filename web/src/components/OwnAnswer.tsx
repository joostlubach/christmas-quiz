import { HostAnswer, HostQuestionView } from '../types';
import { isCorrectOption } from '../scoring';
import { t } from '../texts';
import { AnswerBody } from './AnswerBody';
import { AnswerOption } from './AnswerOption';
import { BigNumber } from './BigNumber';
import { PriceMap } from './PriceMap';

// Only what the player answered, marked right or wrong. The right answer is for the big screen.
export function OwnAnswer({ question, answer }: { question: HostQuestionView; answer: HostAnswer }) {
  const selection = answer.selection ?? [];

  switch (question.type) {
    case 'multiple_choice': {
      const text = question.options[answer.value];
      if (text === undefined) return null;
      return (
        <div className="option-grid">
          <AnswerOption
            index={answer.value}
            text={`${text} ${question.correctIndex !== undefined && isCorrectOption(question.correctIndex, answer.value) ? '✅' : '❌'}`}
          />
        </div>
      );
    }
    case 'multi_select':
      if (selection.length === 0) return <Nothing />;
      return (
        <ol className="tally-list">
          {selection.map((i) => {
            const right = !!question.correctIndexes?.includes(i);
            return (
              <li key={i} className={right ? 'correct' : 'dimmed'}>
                <div className="tally-row">
                  <span>{question.options[i]}</span>
                  <span>{right ? '✅' : '❌'}</span>
                </div>
              </li>
            );
          })}
        </ol>
      );
    case 'price_map': {
      const picked = question.hotels.map((_, h) => question.prices[selection[h] ?? -1] ?? null);
      return (
        <PriceMap
          mapUrl={question.mapUrl}
          aspectRatio={question.aspectRatio}
          hotels={question.hotels}
          prices={picked}
          marks={picked.map((p, h) => (p === null ? null : p === question.correctPrices?.[h] ? 'right' : 'wrong'))}
        />
      );
    }
    // The guess; what they confessed isn't shown to anyone.
    case 'taboo':
      return answer.value < 0 ? <Nothing /> : <BigNumber value={answer.value} />;
    case 'number_guess':
      return <BigNumber value={answer.value} />;
    case 'route_build':
      return selection.length === 0 ? <Nothing /> : <AnswerBody question={question} answer={answer} />;
    default:
      return <AnswerBody question={question} answer={answer} />;
  }
}

function Nothing() {
  return <p className="subtitle">{t('player.reveal.nothing')}</p>;
}
