import { ROUTE_MAP } from '../routeMap';
import './RouteStartMap.css';

// Where the route starts and ends, without any names.
export function RouteStartMap() {
  return (
    <svg className="route-start-map" viewBox={VIEW_BOX}>
      <image href={ROUTE_MAP.image} width={ROUTE_MAP.width} height={ROUTE_MAP.height} />
      {ROUTE_MAP.places.map(({ name, icon, x, y }) => (
        <g key={name} transform={`translate(${x} ${y})`}>
          <circle r={34} />
          <text dy={13}>{icon}</text>
        </g>
      ))}
    </svg>
  );
}

// The part of the map that all the routes stay in.
const VIEW_BOX = '80 230 960 660';
