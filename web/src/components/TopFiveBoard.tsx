import { useRef, useState } from 'react';
import { avatarSrc } from '../avatar';
import { Candidate } from '../types';
import { t } from '../texts';
import { BoardTray } from './BoardTray';
import { useCountdown } from './Countdown';
import './TopFiveBoard.css';

// Player taps people into a top five, best one first; tapping again takes them
// out. Whoever's picked is sent when time runs out.
export function TopFiveBoard({
  candidates,
  startedAt,
  timeLimitSec,
  onSubmit,
}: {
  candidates: Candidate[];
  startedAt: number | null;
  timeLimitSec: number;
  // Indexes into `candidates`.
  onSubmit: (picks: number[]) => void;
}) {
  const [picks, setPicks] = useState<number[]>([]);
  const [submitted, setSubmitted] = useState(false);
  const picksRef = useRef(picks);
  const submittedRef = useRef(false);
  picksRef.current = picks;

  const submit = () => {
    if (submittedRef.current) return;
    submittedRef.current = true;
    setSubmitted(true);
    onSubmit(picksRef.current);
  };
  useCountdown(startedAt, timeLimitSec, submit);

  const size = Math.min(TOP_SIZE, candidates.length);
  const toggle = (i: number) => {
    if (submitted) return;
    if (picks.includes(i)) setPicks(picks.filter((pick) => pick !== i));
    else if (picks.length < size) setPicks([...picks, i]);
  };
  const byName = candidates.map((_, i) => i).sort((a, b) => candidates[a].name.localeCompare(candidates[b].name));

  return (
    <div className="top-five-board tray-board">
      <p className="hint">{t('boards.topFive.hint')}</p>
      <div className="top-five-grid">
        {byName.map((i) => {
          const place = picks.indexOf(i);
          return (
            <button
              key={candidates[i].avatar}
              className={`avatar-option ${place >= 0 ? 'selected' : ''}`}
              disabled={submitted || (place < 0 && picks.length >= size)}
              onClick={() => toggle(i)}
            >
              <img src={avatarSrc(candidates[i].avatar)} alt="" className="avatar-img" />
              <span>{candidates[i].name}</span>
              {place >= 0 && <b className="rank-number">{place + 1}</b>}
            </button>
          );
        })}
      </div>
      {!submitted && (
        <BoardTray
          actions={
            <button className="btn btn-primary" disabled={picks.length < size} onClick={submit}>
              {t('boards.topFive.done')}
            </button>
          }
        />
      )}
    </div>
  );
}

const TOP_SIZE = 5;
