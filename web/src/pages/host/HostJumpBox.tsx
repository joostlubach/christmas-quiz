import { FormEvent, useEffect, useState } from 'react';
import { t } from '../../texts';

// The Go To box: jump to a slide by its 1-based number, resume at the first
// unanswered question, start a new room (a runthrough while Alt is held), or
// skip to the final standings. The actions without a handler are left out.
export function HostJumpBox({
  totalSlides,
  inProgress = false,
  onJump,
  onNewRoom,
  onResume,
  onFinish,
  onClose,
}: {
  totalSlides: number;
  // Starting a new room then asks for confirmation first.
  inProgress?: boolean;
  onJump: (index: number) => void;
  onNewRoom?: (runthrough: boolean) => void;
  onResume?: () => void;
  onFinish?: () => void;
  onClose: () => void;
}) {
  const [value, setValue] = useState('');
  const altHeld = useAltHeld();
  const number = Number(value);
  const valid = Number.isInteger(number) && number >= 1 && number <= totalSlides;

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!valid) return;
    onJump(number - 1);
    onClose();
  };

  const then = (action: () => void) => () => {
    action();
    onClose();
  };

  return (
    <div className="jump-box-backdrop" onClick={onClose}>
      <form className="jump-box" onSubmit={submit} onClick={(e) => e.stopPropagation()}>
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
          onKeyDown={(e) => e.key === 'Escape' && onClose()}
        />
        <button className="btn btn-primary" disabled={!valid}>
          {t('host.jump.go')}
        </button>
        {(onResume || onNewRoom || onFinish) && (
          <div className="jump-box-actions">
            {onResume && (
              <button type="button" className="btn" onClick={then(onResume)}>
                {t('host.jump.resume')}
              </button>
            )}
            {onNewRoom && (
              <button
                type="button"
                className="btn"
                onClick={() => {
                  if (inProgress && !window.confirm(t('host.jump.confirmNewRoom'))) return;
                  then(() => onNewRoom(altHeld))();
                }}
              >
                {altHeld ? t('host.jump.newRunthrough') : t('host.jump.newRoom')}
              </button>
            )}
            {onFinish && (
              <button type="button" className="btn" onClick={then(onFinish)}>
                {t('host.jump.finale')}
              </button>
            )}
          </div>
        )}
      </form>
    </div>
  );
}

function useAltHeld(): boolean {
  const [held, setHeld] = useState(false);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => setHeld(e.altKey);
    const onBlur = () => setHeld(false);
    window.addEventListener('keydown', onKey);
    window.addEventListener('keyup', onKey);
    window.addEventListener('blur', onBlur);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('keyup', onKey);
      window.removeEventListener('blur', onBlur);
    };
  }, []);
  return held;
}
