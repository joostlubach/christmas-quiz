import { useState } from 'react';
import { RouteMapAnimation } from '../../components/RouteMapAnimation';
import { RouteList } from '../../components/RouteList';
import { ROUTE_MAP } from '../../routeMap';
import { t } from '../../texts';

// Every right route, one at a time, traced on the map, with how many built it exactly.
export function RouteReveal({ steps, routes, counts }: { steps: string[]; routes: number[][]; counts: number[] }) {
  const [shown, setShown] = useState(0);
  // Bumped to replay the current route.
  const [play, setPlay] = useState(0);
  const geometry = ROUTE_MAP.routes[shown];

  return (
    <div className="route-reveal">
      <div className="route-reveal-tabs">
        {routes.map((_, r) => (
          <button
            key={r}
            className={`btn ${r === shown ? 'btn-primary' : ''}`}
            onClick={() => {
              setShown(r);
              setPlay((p) => p + 1);
            }}
          >
            {t('host.reveal.routeTab', { n: r + 1 })}
          </button>
        ))}
      </div>
      {geometry ? (
        <RouteMapAnimation key={`${shown}-${play}`} steps={steps} route={routes[shown]} geometry={geometry} />
      ) : (
        <RouteList steps={steps} route={routes[shown]} />
      )}
      <span className="hint">{t('host.reveal.routeCount', { count: counts[shown] ?? 0 })}</span>
    </div>
  );
}
