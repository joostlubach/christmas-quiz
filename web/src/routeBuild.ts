// Mirrors server/src/game/route-build.ts.
export function scoreRoute(route: number[], routes: number[][]): { share: number; exact: number; best: number } {
  let result = { share: 0, exact: 0, best: 0 };
  routes.forEach((right, r) => {
    const exact = right.filter((step, i) => route[i] === step).length;
    const share = exact / Math.max(route.length, right.length);
    if (share > result.share) result = { share, exact, best: r };
  });
  return result;
}
