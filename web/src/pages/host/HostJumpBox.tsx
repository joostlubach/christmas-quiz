import { FormEvent, useEffect, useState } from 'react';
import { t } from '../../texts';
import { DeckCard } from '../../types';
import { SlidePicker } from './SlidePicker';

// The Go To box: jump to a slide by typing its 1-based number or pressing its
// miniature, call time on the question being answered, or reset the game.
export function HostJumpBox({
  totalSlides,
  current,
  loadDeck,
  onJump,
  onTimeUp,
  onReset,
  onClose,
}: {
  totalSlides: number;
  current: number;
  loadDeck: () => Promise<DeckCard[]>;
  onJump: (index: number) => void;
  // Only while a question is being answered.
  onTimeUp?: () => void;
  onReset: () => void;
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

  const jump = (index: number) => {
    onJump(index);
    onClose();
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (valid) jump(number - 1);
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
          {onTimeUp && (
            <button
              type="button"
              className="btn btn-gold"
              onClick={() => {
                onTimeUp();
                onClose();
              }}
            >
              {t('host.jump.timeUp')}
            </button>
          )}
          <button type="button" className="btn jump-box-reset" onClick={onReset}>
            {t('host.jump.reset')}
          </button>
          <button type="button" className="jump-box-close" aria-label={t('host.jump.close')} onClick={onClose}>
            ✕
          </button>
        </div>
        {error && <p className="error-text">{error}</p>}
        <SlidePicker
          cards={cards}
          current={current}
          target={valid ? number - 1 : null}
          onPick={jump}
        />
      </form>
    </div>
  );
}
