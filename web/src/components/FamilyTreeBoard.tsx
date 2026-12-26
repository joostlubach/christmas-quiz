import { PointerEvent as ReactPointerEvent, useEffect, useRef, useState } from 'react';
import {
  FamilyNames,
  flattenPlacement,
  mothersIn,
  NOWHERE,
  Placement,
  placeBaby,
  placeCord,
  placeMother,
  toPlacement,
} from '../familyTree';
import { Cord, cordPath } from './Cord';
import { BoardTray, TRAY_SCROLL_ZONE } from './BoardTray';
import { useCountdown } from './Countdown';
import { FamilyPiece, FamilyTree } from './FamilyTree';
import { t } from '../texts';

// Player drags the parents and babies into the families, then drags the cord on
// each baby to its birth mother.
export function FamilyTreeBoard({
  names,
  startedAt,
  timeLimitSec,
  onSubmit,
}: {
  names: FamilyNames;
  startedAt: number | null;
  timeLimitSec: number;
  onSubmit: (selection: number[]) => void;
}) {
  const { mothers, babies } = names;
  const [placement, setPlacement] = useState<Placement>(() => toPlacement([], names));
  const [drag, setDrag] = useState<DragState | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const placementRef = useRef(placement);
  const submittedRef = useRef(false);
  const pointerRef = useRef({ x: 0, y: 0 });
  placementRef.current = placement;

  const submit = () => {
    if (submittedRef.current) return;
    submittedRef.current = true;
    setSubmitted(true);
    setDrag(null);
    onSubmit(flattenPlacement(placementRef.current));
  };
  useCountdown(startedAt, timeLimitSec, submit);

  const drop = ({ kind, index }: DragState, x: number, y: number) => {
    const target = document.elementFromPoint(x, y);
    const familyEl = target?.closest<HTMLElement>('[data-family]');
    const family = familyEl ? Number(familyEl.dataset.family) : NOWHERE;
    const current = placementRef.current;
    if (kind === 'cord') {
      const own = current.babies[index];
      const mother = family === own ? nearestMother(mothersIn(current, own), x, y, SNAP_DISTANCE) : NOWHERE;
      setPlacement((prev) => placeCord(prev, index, mother));
      return;
    }
    if (family === NOWHERE && !target?.closest('[data-family-tray]')) return;
    if (kind === 'baby') {
      setPlacement((prev) => placeBaby(prev, index, family));
      return;
    }
    // A full family swaps the nearest mother out.
    const others = mothersIn(current, family).filter((m) => m !== index);
    const swapWith = others.length < MOTHERS_PER_FAMILY ? undefined : nearestMother(others, x, y);
    setPlacement((prev) => placeMother(prev, index, family, swapWith));
  };

  const startDrag = ({ kind, index }: FamilyPiece, e: ReactPointerEvent) => {
    if (submittedRef.current) return;
    e.preventDefault();
    pointerRef.current = { x: e.clientX, y: e.clientY };
    setDrag({ kind, index, x: e.clientX, y: e.clientY });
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
  }, [drag?.kind, drag?.index]);

  const allPlaced = [...placement.mothers, ...placement.babies].every((family) => family !== NOWHERE);
  const loose = placement.cords.includes(NOWHERE);
  const cordEnd =
    drag?.kind === 'cord' ? document.querySelector(`[data-cord-end="${drag.index}"]`)?.getBoundingClientRect() : null;

  return (
    <div className="family-board tray-board">
      <div className="baby-tray" data-family-tray>
        {allPlaced && <span className="hint">{t(loose ? 'boards.familyTree.cords' : 'boards.familyTree.allDone')}</span>}
        {mothers.map((name, m) =>
          placement.mothers[m] !== NOWHERE ? null : (
            <span
              key={`mother-${m}`}
              className={`family-mother draggable ${drag?.kind === 'mother' && drag.index === m ? 'dragging' : ''}`}
              onPointerDown={submitted ? undefined : (e) => startDrag({ kind: 'mother', index: m }, e)}
            >
              {name}
            </span>
          ),
        )}
        {babies.map((name, b) =>
          placement.babies[b] !== NOWHERE ? null : (
            <div
              key={`baby-${b}`}
              className={`baby draggable ${drag?.kind === 'baby' && drag.index === b ? 'dragging' : ''}`}
              onPointerDown={submitted ? undefined : (e) => startDrag({ kind: 'baby', index: b }, e)}
            >
              {name}
            </div>
          ),
        )}
      </div>

      <FamilyTree
        names={names}
        placement={placement}
        dragging={drag}
        onPointerDown={submitted ? undefined : startDrag}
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
          {babies[drag.index]}
        </div>
      )}
      {drag?.kind === 'mother' && (
        <span className="family-mother baby-drag-ghost" style={{ left: drag.x, top: drag.y }}>
          {mothers[drag.index]}
        </span>
      )}
      {drag && cordEnd && (
        <svg className="cord-drag-ghost">
          <Cord path={cordPath({ x: cordEnd.left + cordEnd.width / 2, y: cordEnd.top + cordEnd.height / 2 }, drag)} />
        </svg>
      )}
    </div>
  );
}

interface DragState extends FamilyPiece {
  x: number;
  y: number;
}

const EDGE_ZONE = 60;
const SCROLL_SPEED = 8;
const SNAP_DISTANCE = 44;
const MOTHERS_PER_FAMILY = 2;

// Which of `mothers` has her name closest, or NOWHERE when none is within `maxDistance`.
function nearestMother(mothers: number[], x: number, y: number, maxDistance = Infinity): number {
  let best = NOWHERE;
  let bestDistance = maxDistance;
  mothers.forEach((m) => {
    const rect = document.querySelector(`.family-board .family [data-mother="${m}"]`)?.getBoundingClientRect();
    if (!rect) return;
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
