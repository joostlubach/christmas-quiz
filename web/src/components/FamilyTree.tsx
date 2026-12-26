import { PointerEvent as ReactPointerEvent, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { FamilyNames, mothersIn, NOWHERE, Placement, PlacementMarks } from '../familyTree';
import { Cord, cordPath } from './Cord';

// The families as cards, with the parents and babies placed in them and their
// umbilical cords. Cards and mothers carry data attributes for FamilyTreeBoard's drops.
export function FamilyTree({
  names: { fathers, mothers, babies },
  placement,
  marks,
  notes,
  large,
  dragging,
  onPointerDown,
}: {
  names: FamilyNames;
  placement: Placement;
  marks?: PlacementMarks;
  // Shown behind each baby's name.
  notes?: string[];
  large?: boolean;
  // What's being dragged, drawn elsewhere meanwhile.
  dragging?: FamilyPiece | null;
  onPointerDown?: (piece: FamilyPiece, e: ReactPointerEvent) => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [cords, setCords] = useState<{ baby: number; path: string }[]>([]);

  const measure = useRef(() => {});
  measure.current = () => {
    const root = ref.current;
    if (!root) return;
    const origin = root.getBoundingClientRect();
    const next = placement.cords.flatMap((cord, baby) => {
      const from = root.querySelector(`[data-cord-end="${baby}"]`)?.getBoundingClientRect();
      const to = root.querySelector(`[data-mother="${cord}"]`)?.getBoundingClientRect();
      if (cord === NOWHERE || !from || !to) return [];
      return [
        {
          baby,
          path: cordPath(
            { x: from.left + from.width / 2 - origin.left, y: from.top + from.height / 2 - origin.top },
            { x: to.left + to.width / 2 - origin.left, y: to.bottom - origin.top },
          ),
        },
      ];
    });
    setCords((prev) => (JSON.stringify(prev) === JSON.stringify(next) ? prev : next));
  };
  useLayoutEffect(() => measure.current());
  useEffect(() => {
    const observer = new ResizeObserver(() => measure.current());
    observer.observe(ref.current!);
    document.fonts.ready.then(() => measure.current());
    return () => observer.disconnect();
  }, []);

  const isDragged = (kind: FamilyPiece['kind'], index: number) => dragging?.kind === kind && dragging.index === index;
  const cordHidden = (baby: number) =>
    isDragged('baby', baby) || isDragged('cord', baby) || (placement.cords[baby] !== NOWHERE && isDragged('mother', placement.cords[baby]));

  return (
    <div className={`family-tree ${large ? 'large' : ''}`} ref={ref}>
      {fathers.map((father, f) => (
        <div key={f} className="family" data-family={f}>
          <div className="family-father">🧬 {father}</div>
          <div className="family-mothers">
            {mothers.map((name, m) =>
              placement.mothers[m] !== f ? null : (
                <span
                  key={m}
                  className={`family-mother ${isDragged('mother', m) ? 'dragging' : ''} ${
                    marks ? (marks.mothers[m] ? 'right' : 'wrong') : ''
                  } ${onPointerDown ? 'draggable' : ''}`}
                  data-mother={m}
                  onPointerDown={onPointerDown && ((e) => onPointerDown({ kind: 'mother', index: m }, e))}
                >
                  {name}
                </span>
              ),
            )}
          </div>
          <div className="family-kids">
            {babies.map((name, b) =>
              placement.babies[b] !== f ? null : (
                <div
                  key={b}
                  className={`baby placed ${isDragged('baby', b) ? 'dragging' : ''} ${
                    marks ? (marks.babies[b] ? 'right' : 'wrong') : ''
                  } ${onPointerDown ? 'draggable' : ''}`}
                  onPointerDown={onPointerDown && ((e) => onPointerDown({ kind: 'baby', index: b }, e))}
                >
                  <span
                    className={`cord-end ${
                      placement.cords[b] === NOWHERE && mothersIn(placement, placement.babies[b]).length > 0 ? 'loose' : ''
                    } ${onPointerDown ? 'draggable' : ''}`}
                    data-cord-end={b}
                    onPointerDown={
                      onPointerDown &&
                      ((e) => {
                        e.stopPropagation();
                        onPointerDown({ kind: 'cord', index: b }, e);
                      })
                    }
                  />
                  {name}
                  {notes && <span className="baby-note">{notes[b]}</span>}
                </div>
              ),
            )}
          </div>
        </div>
      ))}
      <svg className="cords">
        {cords
          .filter(({ baby }) => !cordHidden(baby))
          .map(({ baby, path }) => (
            <Cord key={baby} path={path} wrong={marks && !marks.cords[baby]} />
          ))}
      </svg>
    </div>
  );
}

// `index` is the mother's, or the baby's (for its cord too).
export interface FamilyPiece {
  kind: 'mother' | 'baby' | 'cord';
  index: number;
}
