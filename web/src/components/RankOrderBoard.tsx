import { useRef, useState } from 'react';
import { useCountdown } from './Countdown';
import { t } from '../texts';

// Player taps the options in order, first place first. Tapping one that's
// already placed takes it out again; the ones below it move up.
export function RankOrderBoard({
  options,
  topLabel,
  bottomLabel,
  startedAt,
  timeLimitSec,
  onSubmit,
}: {
  options: string[];
  topLabel: string;
  bottomLabel: string;
  startedAt: number | null;
  timeLimitSec: number;
  onSubmit: (order: number[]) => void;
}) {
  const [order, setOrder] = useState<number[]>([]);
  const [submitted, setSubmitted] = useState(false);
  const orderRef = useRef(order);
  const submittedRef = useRef(false);
  orderRef.current = order;

  const toggle = (i: number) => {
    if (submittedRef.current) return;
    setOrder((prev) => (prev.includes(i) ? prev.filter((j) => j !== i) : [...prev, i]));
  };

  const submit = () => {
    if (submittedRef.current) return;
    submittedRef.current = true;
    setSubmitted(true);
    onSubmit(orderRef.current);
  };
  useCountdown(startedAt, timeLimitSec, submit);

  const left = options.map((_, i) => i).filter((i) => !order.includes(i));

  return (
    <div className="multi-select-board rank-order-board">
      <div className="hint">{t('boards.rankOrder.top', { label: topLabel })}</div>
      {order.length > 0 && (
        <div className="multi-select-list">
          {order.map((i, place) => (
            <button key={i} className="multi-select-option selected" disabled={submitted} onClick={() => toggle(i)}>
              <span className="rank-number">{place + 1}</span>
              {options[i]}
            </button>
          ))}
        </div>
      )}
      {left.length > 0 && (
        <>
          {order.length > 0 && <div className="hint">{t('boards.rankOrder.next', { place: order.length + 1 })}</div>}
          <div className="multi-select-list">
            {left.map((i) => (
              <button key={i} className="multi-select-option" disabled={submitted} onClick={() => toggle(i)}>
                <span className="rank-number empty" />
                {options[i]}
              </button>
            ))}
          </div>
        </>
      )}
      <div className="hint">{t('boards.rankOrder.bottom', { label: bottomLabel, place: options.length })}</div>

      {!submitted && (
        <button className="btn btn-primary btn-lg" disabled={left.length > 0} onClick={submit}>
          {left.length > 0 ? t('boards.rankOrder.left', { count: left.length }) : t('boards.rankOrder.done')}
        </button>
      )}
    </div>
  );
}
