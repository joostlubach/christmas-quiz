// A cocktail glass with a layer per ingredient. The layers' areas match their
// share of the glass, so it can be filled by eye.
export function CocktailGlass({
  poured,
  colors,
  glassMl,
  className = '',
}: {
  // Per ingredient, in ml.
  poured: number[];
  colors: string[];
  glassMl: number;
  className?: string;
}) {
  let total = 0;
  const layers = poured.map((ml, i) => {
    const from = levelY(total / glassMl);
    total += ml;
    return { from, to: levelY(total / glassMl), color: colors[i] };
  });

  return (
    <svg viewBox="0 0 200 230" className={className} aria-hidden>
      {layers.map(
        ({ from, to, color }, i) =>
          from > to && (
            <polygon
              key={i}
              fill={color}
              points={`${100 - halfWidth(from)},${from} ${100 - halfWidth(to)},${to} ${100 + halfWidth(to)},${to} ${100 + halfWidth(from)},${from}`}
            />
          ),
      )}
      <path
        d={`M${100 - RIM} ${TOP} L100 ${BOTTOM} L${100 + RIM} ${TOP} M100 ${BOTTOM} V215 M60 218 H140`}
        fill="none"
        stroke="#33413d"
        strokeWidth="5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function levelY(share: number): number {
  return BOTTOM - Math.sqrt(Math.min(1, share)) * (BOTTOM - FULL);
}

function halfWidth(y: number): number {
  return ((BOTTOM - y) / (BOTTOM - TOP)) * RIM;
}

const RIM = 90;
const TOP = 10;
const BOTTOM = 125;
// The level of a full glass, just under the rim.
const FULL = 20;
