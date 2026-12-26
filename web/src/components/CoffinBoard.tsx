import { PointerEvent as ReactPointerEvent, useEffect, useRef, useState } from 'react';
import { BoardTray } from './BoardTray';
import { useCountdown } from './Countdown';
import { t } from '../texts';

// Multi-select as a coffin: player drags names into it (or taps them), and
// back out again. Whoever's in the coffin when it closes is the answer.
export function CoffinBoard({
  options,
  startedAt,
  timeLimitSec,
  onSubmit,
}: {
  options: string[];
  startedAt: number | null;
  timeLimitSec: number;
  onSubmit: (selected: number[]) => void;
}) {
  const [buried, setBuried] = useState<number[]>([]);
  const [drag, setDrag] = useState<DragState | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const buriedRef = useRef(buried);
  const draggedRef = useRef(false);
  const submittedRef = useRef(false);
  buriedRef.current = buried;

  const submit = () => {
    if (submittedRef.current) return;
    submittedRef.current = true;
    setSubmitted(true);
    setDrag(null);
    onSubmit(buriedRef.current);
  };
  useCountdown(startedAt, timeLimitSec, submit);

  const place = (option: number, inCoffin: boolean) =>
    setBuried((prev) => (inCoffin ? [...prev.filter((i) => i !== option), option] : prev.filter((i) => i !== option)));

  const startDrag = (option: number, e: ReactPointerEvent) => {
    if (submittedRef.current) return;
    e.preventDefault();
    // Stays set through the click that follows a drag, so that click is ignored.
    draggedRef.current = false;
    setDrag({ option, startX: e.clientX, startY: e.clientY, x: e.clientX, y: e.clientY, moved: false, over: false });
  };

  useEffect(() => {
    if (!drag) return;
    const onMove = (e: PointerEvent) => {
      if (Math.hypot(e.clientX - drag.startX, e.clientY - drag.startY) > TAP_SLOP) draggedRef.current = true;
      const moved = draggedRef.current;
      const over = moved && Boolean(document.elementFromPoint(e.clientX, e.clientY)?.closest('[data-coffin]'));
      setDrag((prev) => prev && { ...prev, x: e.clientX, y: e.clientY, moved, over });
    };
    // Taps are handled by the chip's click instead.
    const onUp = (e: PointerEvent) => {
      setDrag((prev) => {
        if (prev?.moved) {
          const target = document.elementFromPoint(e.clientX, e.clientY);
          place(prev.option, Boolean(target?.closest('[data-coffin]')));
        }
        return null;
      });
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [drag?.option]);

  const chip = (option: number) => (
    <div
      key={option}
      className={`coffin-name ${drag?.option === option && drag.moved ? 'dragging' : ''}`}
      onPointerDown={submitted ? undefined : (e) => startDrag(option, e)}
      onClick={() => !submittedRef.current && !draggedRef.current && place(option, !buriedRef.current.includes(option))}
    >
      {options[option]}
    </div>
  );

  return (
    <div className="coffin-board tray-board">
      <p className="hint">{t('boards.coffin.hint')}</p>
      <div className="coffin-pile">{options.map((_, i) => i).filter((i) => !buried.includes(i)).map(chip)}</div>
      <div className={`coffin ${submitted ? 'closed' : ''} ${drag?.over ? 'hover' : ''}`} data-coffin>
        {HANDLES.map((h) => (
          <div key={h} className={`coffin-handle ${h}`} />
        ))}
        <div className="coffin-box">
          <div className="coffin-lining">
            <div className="coffin-pillow" />
            <div className="coffin-names">{buried.map(chip)}</div>
          </div>
        </div>
        <div className="coffin-lid">
          <div className="coffin-cross" />
          <div className="coffin-plaque">{t('boards.coffin.lid')}</div>
        </div>
      </div>

      {!submitted && (
        <BoardTray
          actions={
            <button className="btn btn-primary" onClick={submit}>
              {t('boards.coffin.done')}
            </button>
          }
        />
      )}

      {drag?.moved && (
        <div className="coffin-name coffin-drag-ghost" style={{ left: drag.x, top: drag.y }}>
          {options[drag.option]}
        </div>
      )}
    </div>
  );
}

interface DragState {
  option: number;
  startX: number;
  startY: number;
  x: number;
  y: number;
  // Past the tap slop: a drag, not a tap.
  moved: boolean;
  over: boolean;
}

const HANDLES = ['left top', 'left bottom', 'right top', 'right bottom'];

const TAP_SLOP = 8;
