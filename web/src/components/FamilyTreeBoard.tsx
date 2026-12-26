import { PointerEvent as ReactPointerEvent, useEffect, useRef, useState } from 'react';
import { familyOf, motherOf, NO_TIE, tie } from '../familyTree';
import { Cord, cordPath } from './Cord';
import { BoardTray, TRAY_SCROLL_ZONE } from './BoardTray';
import { useCountdown } from './Countdown';
import { FamilyTree } from './FamilyTree';
import { t } from '../texts';

// Player drags each baby into a family, then drags the cord on the baby to
// its birth mother.
export function FamilyTreeBoard({
  families,
  babies,
  startedAt,
  timeLimitSec,
  onSubmit,
}: {
  families: { father: string; mothers: string[] }[];
  babies: string[];
  startedAt: number | null;
  timeLimitSec: number;
  onSubmit: (ties: number[]) => void;
}) {
  const [ties, setTies] = useState<number[]>(() => babies.map(() => NO_TIE));
  const [drag, setDrag] = useState<DragState | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const tiesRef = useRef(ties);
  const submittedRef = useRef(false);
  const pointerRef = useRef({ x: 0, y: 0 });
  tiesRef.current = ties;

  const submit = () => {
    if (submittedRef.current) return;
    submittedRef.current = true;
    setSubmitted(true);
    setDrag(null);
    onSubmit(tiesRef.current);
  };
  useCountdown(startedAt, timeLimitSec, submit);

  const setTie = (baby: number, value: number) => setTies((prev) => prev.map((old, b) => (b === baby ? value : old)));

  const drop = ({ kind, baby }: DragState, x: number, y: number) => {
    const target = document.elementFromPoint(x, y);
    const current = tiesRef.current[baby];
    const familyEl = target?.closest<HTMLElement>('[data-family]');
    const family = familyEl ? Number(familyEl.dataset.family) : null;
    if (kind === 'baby') {
      if (family !== null) {
        // Back in its own family, it keeps its cord.
        if (current < 0 || familyOf(current) !== family) setTie(baby, tie(family, null));
      } else if (target?.closest('[data-baby-tray]')) setTie(baby, NO_TIE);
      return;
    }
    const own = familyOf(current);
    setTie(baby, tie(own, family === own ? nearestMother(own, x, y) : null));
  };

  const startDrag = (kind: DragState['kind'], baby: number, e: ReactPointerEvent) => {
    if (submittedRef.current) return;
    e.preventDefault();
    pointerRef.current = { x: e.clientX, y: e.clientY };
    setDrag({ kind, baby, x: e.clientX, y: e.clientY });
  };

  useEffect(() => {
    if (!drag) return;
    const onMove = (e: PointerEvent) => {
      pointerRef.current = { x: e.clientX, y: e.clientY };
      setDrag((prev) => prev && { ...prev, x: e.clientX, y: e.clientY });
    };
    const onUp = (e: PointerEvent) => {
      if (e.type === 'pointerup') drop(drag, e.clientX, e.clientY);
      setDrag(null);
    };
    let frame = requestAnimationFrame(function autoScroll() {
      const { y } = pointerRef.current;
      if (y < EDGE_ZONE) window.scrollBy(0, -SCROLL_SPEED);
      else if (y > window.innerHeight - TRAY_SCROLL_ZONE) window.scrollBy(0, SCROLL_SPEED);
      frame = requestAnimationFrame(autoScroll);
    });
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [drag?.kind, drag?.baby]);

  const tray = babies.map((_, b) => b).filter((b) => ties[b] < 0);
  const loose = ties.some((value) => motherOf(value) === null);
  const cordEnd =
    drag?.kind === 'cord' ? document.querySelector(`[data-cord-end="${drag.baby}"]`)?.getBoundingClientRect() : null;

  return (
    <div className="family-board tray-board">
      <div className="baby-tray" data-baby-tray>
        {tray.length === 0 && <span className="hint">{t(loose ? 'boards.familyTree.cords' : 'boards.familyTree.allDone')}</span>}
        {tray.map((b) => (
          <div
            key={b}
            className={`baby draggable ${drag?.baby === b ? 'dragging' : ''}`}
            onPointerDown={submitted ? undefined : (e) => startDrag('baby', b, e)}
          >
            👶 {babies[b]}
          </div>
        ))}
      </div>

      <FamilyTree
        families={families}
        babies={babies}
        ties={ties}
        dragging={drag}
        onBabyPointerDown={submitted ? undefined : (b, e) => startDrag('baby', b, e)}
        onCordPointerDown={submitted ? undefined : (b, e) => startDrag('cord', b, e)}
      />

      {!submitted && (
        <BoardTray
          actions={
            <button className="btn btn-primary" onClick={submit}>
              {t('boards.familyTree.done')}
            </button>
          }
        />
      )}

      {drag?.kind === 'baby' && (
        <div className="baby baby-drag-ghost" style={{ left: drag.x, top: drag.y }}>
          👶 {babies[drag.baby]}
        </div>
      )}
      {drag && cordEnd && (
        <svg className="cord-drag-ghost">
          <Cord path={cordPath({ x: cordEnd.left + cordEnd.width / 2, y: cordEnd.top + cordEnd.height / 2 }, drag)} />
        </svg>
      )}
    </div>
  );
}

interface DragState {
  kind: 'baby' | 'cord';
  baby: number;
  x: number;
  y: number;
}

const EDGE_ZONE = 60;
const SCROLL_SPEED = 8;
const SNAP_DISTANCE = 44;

// The family's mother whose name is closest, or null when none is near.
function nearestMother(family: number, x: number, y: number): number | null {
  let best: number | null = null;
  let bestDistance = SNAP_DISTANCE;
  document.querySelectorAll<HTMLElement>(`.family-board [data-mother^="${family}-"]`).forEach((el, m) => {
    const rect = el.getBoundingClientRect();
    const dx = Math.max(rect.left - x, 0, x - rect.right);
    const dy = Math.max(rect.top - y, 0, y - rect.bottom);
    const distance = Math.hypot(dx, dy);
    if (distance < bestDistance) {
      bestDistance = distance;
      best = m;
    }
  });
  return best;
}
