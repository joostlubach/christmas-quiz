import { Point } from '../types';

// An umbilical cord, for inside an <svg>.
export function Cord({ path, wrong }: { path: string; wrong?: boolean }) {
  return (
    <g className={`cord ${wrong ? 'wrong' : ''}`}>
      <path d={path} className="cord-body" />
      <path d={path} className="cord-twist" />
    </g>
  );
}

// A slack S-curve between two points.
export function cordPath(from: Point, to: Point): string {
  const dy = to.y - from.y;
  const sway = 14;
  return `M ${from.x} ${from.y} C ${from.x - sway} ${from.y + dy * 0.45}, ${to.x + sway} ${to.y - dy * 0.45}, ${to.x} ${to.y}`;
}
