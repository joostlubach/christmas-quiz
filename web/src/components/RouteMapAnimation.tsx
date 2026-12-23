import { useMemo } from 'react';
import { useElapsed } from '../hooks/useElapsed';
import { ROUTE_MAP, type RouteGeometry } from '../routeMap';
import { buildTimeline, lengthAt, pointAt, stopsReached } from '../routeTimeline';
import { RouteList } from './RouteList';
import { RouteStepIcon } from './RouteStepIcon';

// Draws a route from Taboo to Church; at each turn its step pops up on the map and joins the list.
export function RouteMapAnimation({ steps, route, geometry }: { steps: string[]; route: number[]; geometry: RouteGeometry }) {
  const timeline = useMemo(() => buildTimeline(geometry), [geometry]);
  const elapsed = useElapsed(timeline.duration);
  const length = lengthAt(timeline, elapsed);
  const [headX, headY] = pointAt(timeline, length);
  const reached = Math.min(route.length, stopsReached(timeline, length));
  const done = elapsed >= timeline.duration;
  const current = reached > 0 && !done ? geometry.points[geometry.stops[reached - 1]] : null;
  const { width, height } = ROUTE_MAP;

  return (
    <div className="route-map">
      <div className="route-map-canvas" style={{ aspectRatio: `${width} / ${height}` }}>
        <svg viewBox={`0 0 ${width} ${height}`}>
          <image href={ROUTE_MAP.image} width={width} height={height} />
          <polyline
            className="route-map-line"
            points={geometry.points.map((p) => p.join(',')).join(' ')}
            strokeDasharray={timeline.total}
            strokeDashoffset={timeline.total - length}
          />
          {geometry.stops.slice(0, reached).map((s, i) => (
            <g key={i} className="route-map-stop" transform={`translate(${geometry.points[s].join(' ')})`}>
              <circle r={16} />
              <text dy={6}>{i + 1}</text>
            </g>
          ))}
          {ROUTE_MAP.places.map((place) => (
            <g key={place.name} className="route-map-place" transform={`translate(${place.x} ${place.y})`}>
              <circle r={13} />
              <text y={-22}>{place.name}</text>
            </g>
          ))}
          {!done && <circle className="route-map-head" cx={headX} cy={headY} r={9} />}
        </svg>
        {current && (
          <div
            key={reached}
            className="route-map-callout"
            style={{ left: `${(current[0] / width) * 100}%`, top: `${(current[1] / height) * 100}%` }}
          >
            <RouteStepIcon step={steps[route[reached - 1]]} />
          </div>
        )}
      </div>
      <RouteList steps={steps} route={route.slice(0, reached)} />
    </div>
  );
}
