import { RouteList } from '../../components/RouteList';
import { t } from '../../texts';

// Every right route, with how many built each one exactly.
export function RouteReveal({ steps, routes, counts }: { steps: string[]; routes: number[][]; counts: number[] }) {
  return (
    <div className="route-reveal">
      {routes.map((route, r) => (
        <div key={r} className="route-reveal-column">
          <RouteList steps={steps} route={route} />
          <span className="hint">{t('host.reveal.routeCount', { count: counts[r] ?? 0 })}</span>
        </div>
      ))}
    </div>
  );
}
