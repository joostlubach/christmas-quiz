import type { ReactNode } from 'react';

// Pictogram for a route step, by its text. Unknown steps fall back to the text.
export function RouteStepIcon({ step }: { step: string }) {
  const icon = ICONS[step.toLowerCase()];
  if (!icon) return <span className="route-step-text">{step}</span>;
  return (
    <svg
      className="route-step-icon"
      viewBox="0 0 48 48"
      fill="none"
      stroke="currentColor"
      strokeWidth={4}
      strokeLinecap="round"
      strokeLinejoin="round"
      role="img"
      aria-label={step}
    >
      <title>{step}</title>
      {icon}
    </svg>
  );
}

const MIRROR = 'translate(48 0) scale(-1 1)';

const turnRight = (
  <>
    <path d="M16 44 V26 Q16 16 26 16 H40" />
    <path d="M33 9 L40 16 L33 23" />
  </>
);

const onYourRight = (
  <>
    <path d="M8 45 V38 Q8 31 15 31 H22" />
    <path d="M16 25 L22 31 L16 37" />
    <path d="M27 25 L35.5 16.5 L44 25 V40 H27 Z" fill="currentColor" strokeWidth={2} />
    <path d="M35.5 4 V14 M31.5 8 H39.5" strokeWidth={3} />
  </>
);

const ICONS: Record<string, ReactNode> = {
  'first right': turnRight,
  'first left': <g transform={MIRROR}>{turnRight}</g>,
  "it's on your right": onYourRight,
  "it's on your left": <g transform={MIRROR}>{onYourRight}</g>,
  'cross the bridge': (
    <>
      <path d="M4 26 Q24 8 44 26" />
      <path d="M12 34 Q24 22 36 34" strokeWidth={3} />
      <path d="M4 42 Q8 38 12 42 T20 42 T28 42 T36 42 T44 42" strokeWidth={3} />
    </>
  ),
  'cross the street': (
    <>
      <path d="M4 10 H44 M4 38 H44" strokeWidth={3} />
      <g fill="currentColor" stroke="none">
        <rect x="8" y="15" width="5" height="18" rx="1" />
        <rect x="17" y="15" width="5" height="18" rx="1" />
        <rect x="26" y="15" width="5" height="18" rx="1" />
        <rect x="35" y="15" width="5" height="18" rx="1" />
      </g>
    </>
  ),
};
