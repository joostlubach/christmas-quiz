import type { CSSProperties } from 'react';
import './Sparkles.css';

// Golden sparkles welling up from a point in the surrounding picture, given in percentages.
export function Sparkles({ x, y }: { x: number; y: number }) {
  return (
    <div className="sparkles" style={{ left: `${x}%`, top: `${y}%` }} aria-hidden>
      <i className="sparkles-glow" />
      {SPARKLES.map((style, i) => (
        <i key={i} className="sparkle" style={style} />
      ))}
    </div>
  );
}

const COUNT = 70;
// In step with fairy-dream.mp3.
const SPREAD_S = 10;

const SPARKLES = Array.from({ length: COUNT }, (_, i) => {
  const random = (salt: number) => Math.abs(Math.sin((i + 1) * 12.9898 + salt * 78.233) * 43758.5453) % 1;
  return {
    '--drift': `${(random(1) - 0.5) * 34}vh`,
    '--rise': `${-12 - random(2) * 34}vh`,
    '--size': `${0.8 + random(3) * 2.2}vh`,
    animationDelay: `${(i / COUNT) * SPREAD_S}s`,
    animationDuration: `${2.4 + random(4) * 1.8}s`,
  } as CSSProperties;
});
