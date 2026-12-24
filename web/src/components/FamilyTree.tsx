import { PointerEvent as ReactPointerEvent, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { familyOf, motherOf, TieMark } from '../familyTree';
import { Cord, cordPath } from './Cord';

// The families as cards, with the babies placed in them and their umbilical
// cords. Cards and mothers carry data attributes for FamilyTreeBoard's drops.
export function FamilyTree({
  families,
  babies,
  ties,
  marks,
  notes,
  large,
  dragging,
  onBabyPointerDown,
  onCordPointerDown,
}: {
  families: { father: string; mothers: string[] }[];
  babies: string[];
  // Per baby (see familyTree.ts), -1 for not placed.
  ties: number[];
  marks?: TieMark[];
  // Shown behind each baby's name.
  notes?: string[];
  large?: boolean;
  // The baby or cord being dragged, drawn elsewhere meanwhile.
  dragging?: { kind: 'baby' | 'cord'; baby: number } | null;
  onBabyPointerDown?: (baby: number, e: ReactPointerEvent) => void;
  onCordPointerDown?: (baby: number, e: ReactPointerEvent) => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [cords, setCords] = useState<{ baby: number; path: string }[]>([]);

  const measure = useRef(() => {});
  measure.current = () => {
    const root = ref.current;
    if (!root) return;
    const origin = root.getBoundingClientRect();
    const next = ties.flatMap((tie, baby) => {
      const mother = motherOf(tie);
      const from = root.querySelector(`[data-cord-end="${baby}"]`)?.getBoundingClientRect();
      const to = root.querySelector(`[data-mother="${familyOf(tie)}-${mother}"]`)?.getBoundingClientRect();
      if (mother === null || !from || !to) return [];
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

  return (
    <div className={`family-tree ${large ? 'large' : ''}`} ref={ref}>
      {families.map((family, f) => (
        <div key={f} className="family" data-family={f}>
          <div className="family-father">🧬 {family.father}</div>
          <div className="family-mothers">
            {family.mothers.map((mother, m) => (
              <span key={m} className="family-mother" data-mother={`${f}-${m}`}>
                {mother}
              </span>
            ))}
          </div>
          <div className="family-kids">
            {babies.map((name, b) =>
              ties[b] < 0 || familyOf(ties[b]) !== f ? null : (
                <div
                  key={b}
                  className={`baby placed ${dragging?.kind === 'baby' && dragging.baby === b ? 'dragging' : ''} ${
                    marks ? (marks[b].family ? 'right' : 'wrong') : ''
                  } ${onBabyPointerDown ? 'draggable' : ''}`}
                  onPointerDown={onBabyPointerDown && ((e) => onBabyPointerDown(b, e))}
                >
                  <span
                    className={`cord-end ${motherOf(ties[b]) === null ? 'loose' : ''} ${onCordPointerDown ? 'draggable' : ''}`}
                    data-cord-end={b}
                    onPointerDown={
                      onCordPointerDown &&
                      ((e) => {
                        e.stopPropagation();
                        onCordPointerDown(b, e);
                      })
                    }
                  />
                  👶 {name}
                  {notes && <span className="baby-note">{notes[b]}</span>}
                </div>
              ),
            )}
          </div>
        </div>
      ))}
      <svg className="cords">
        {cords
          .filter(({ baby }) => dragging?.baby !== baby)
          .map(({ baby, path }) => (
            <Cord key={baby} path={path} wrong={marks && !marks[baby].cord} />
          ))}
      </svg>
    </div>
  );
}
