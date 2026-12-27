import { ROUTE_MAP } from '../routeMap';
import './RouteQuestionMap.css';

// The streets the route runs through, with nothing marked: finding Taboo and Church is part of it.
export function RouteQuestionMap() {
  return (
    <svg className="route-question-map" viewBox={VIEW_BOX}>
      <image href={ROUTE_MAP.image} width={ROUTE_MAP.width} height={ROUTE_MAP.height} />
    </svg>
  );
}

// The part of the map that all the routes stay in.
const VIEW_BOX = '80 230 960 660';
