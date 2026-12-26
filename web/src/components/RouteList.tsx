import { RouteStepIcon } from './RouteStepIcon';

// A route, step by step. With `marks`, each step is marked right or wrong.
export function RouteList({ steps, route, marks }: { steps: string[]; route: number[]; marks?: boolean[] }) {
  return (
    <ol className="route-list">
      {route.map((step, i) => (
        <li key={i} className={marks ? (marks[i] ? 'correct' : 'wrong') : ''}>
          <span className="route-number">{i + 1}</span>
          <RouteStepIcon step={steps[step]} />
        </li>
      ))}
    </ol>
  );
}
