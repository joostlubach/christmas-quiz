import { FormEvent, useEffect, useState } from 'react';
import { t } from '../../texts';
import { DeckCard } from '../../types';
import { SlidePicker } from './SlidePicker';

// The Go To box: jump to a slide by typing its 1-based number or pressing its
// miniature, resume at the first unanswered question, start a new room, or
// skip to the final standings.
export function HostJumpBox({
  totalSlides,
  current,
  inProgress,
  loadDeck,
  onJump,
  onNewRoom,
  onResume,
  onFinish,
  onClose,
}: {
  totalSlides: number;
  current: number;
  // Starting a new room then asks for confirmation first.
  inProgress: boolean;
  loadDeck: () => Promise<DeckCard[]>;
  onJump: (index: number) => void;
  onNewRoom: () => void;
  onResume: () => void;
  onFinish: () => void;
  onClose: () => void;
}) {
  const [value, setValue] = useState('');
  const [cards, setCards] = useState<DeckCard[]>([]);
  const [error, setError] = useState<string | null>(null);
  const number = Number(value);
  const valid = Number.isInteger(number) && number >= 1 && number <= totalSlides;

  useEffect(() => {
    loadDeck().then(setCards, (err) => setError((err as Error).message));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const then = (action: () => void) => () => {
    action();
    onClose();
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (valid) then(() => onJump(number - 1))();
  };

  const newRoom = () => {
    if (inProgress && !window.confirm(t('host.jump.confirmNewRoom'))) return;
    then(onNewRoom)();
  };

  return (
    <div className="jump-box-backdrop" onClick={onClose}>
      <form
        className="jump-box"
        onSubmit={submit}
        onClick={(e) => e.stopPropagation()}
        onKeyDown={(e) => {
          if (e.key === 'Escape') onClose();
          // Keeps the space bar on these buttons from advancing the game (see HostPage).
          if (e.code === 'Space') e.stopPropagation();
        }}
      >
        <div className="jump-box-bar">
          <label className="hint" htmlFor="jump-box-input">
            {t('host.jump.label', { total: totalSlides })}
          </label>
          <input
            id="jump-box-input"
            type="number"
            min={1}
            max={totalSlides}
            autoFocus
            value={value}
            onChange={(e) => setValue(e.target.value)}
          />
          <button className="btn btn-primary" disabled={!valid}>
            {t('host.jump.go')}
          </button>
          <div className="jump-box-actions">
            <button type="button" className="btn" onClick={then(onResume)}>
              {t('host.jump.resume')}
            </button>
            <button type="button" className="btn" onClick={newRoom}>
              {t('host.jump.newRoom')}
            </button>
            <button type="button" className="btn" onClick={then(onFinish)}>
              {t('host.jump.finale')}
            </button>
          </div>
        </div>
        {error && <p className="error-text">{error}</p>}
        <SlidePicker
          cards={cards}
          current={current}
          target={valid ? number - 1 : null}
          onPick={(index) => then(() => onJump(index))()}
        />
      </form>
    </div>
  );
}
