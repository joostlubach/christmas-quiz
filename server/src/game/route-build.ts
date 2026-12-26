// Scores a route against the closest of the right ones.
export function scoreRoute(route: number[], routes: number[][]): RouteScore {
  const scores = routes.map((right) => compareRoute(route, right));
  const { distance, marks } = scores.reduce((best, score) => (score.distance < best.distance ? score : best), {
    distance: Infinity,
    marks: route.map(() => false),
  });
  const share = route.length === 0 ? 0 : Math.max(0, 1 - distance / MAX_MISTAKES);
  return { share, exact: marks.filter(Boolean).length, marks };
}

// Levenshtein: a missing, extra or wrong step is one mistake each, and doesn't
// throw off the steps after it.
function compareRoute(route: number[], right: number[]): { distance: number; marks: boolean[] } {
  // d[i][j]: mistakes between the first i steps of the route and the first j of the right one.
  const d = Array.from({ length: route.length + 1 }, (_, i) => Array.from({ length: right.length + 1 }, (_, j) => (i === 0 ? j : j === 0 ? i : 0)));
  for (let i = 1; i <= route.length; i++) {
    for (let j = 1; j <= right.length; j++) {
      const swap = d[i - 1][j - 1] + (route[i - 1] === right[j - 1] ? 0 : 1);
      d[i][j] = Math.min(swap, d[i - 1][j] + 1, d[i][j - 1] + 1);
    }
  }

  const marks = route.map(() => false);
  let i = route.length;
  let j = right.length;
  while (i > 0 && j > 0) {
    const same = route[i - 1] === right[j - 1];
    if (d[i][j] === d[i - 1][j - 1] + (same ? 0 : 1)) {
      marks[i - 1] = same;
      i--;
      j--;
    } else if (d[i][j] === d[i - 1][j] + 1) i--;
    else j--;
  }
  return { distance: d[route.length][right.length], marks };
}

export interface RouteScore {
  share: number;
  // How many steps are right.
  exact: number;
  // Per step of the route, whether it's right.
  marks: boolean[];
}

// Each mistake costs a quarter of the points.
const MAX_MISTAKES = 4;
