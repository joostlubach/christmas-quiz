import { RouteStepIcon } from './RouteStepIcon';

// A route, step by step. With `rightRoute`, each step is marked right or wrong against it.
export function RouteList({ steps, route, rightRoute }: { steps: string[]; route: number[]; rightRoute?: number[] }) {
  return (
    <ol className="route-list">
      {route.map((step, i) => (
        <li key={i} className={rightRoute ? (rightRoute[i] === step ? 'correct' : 'wrong') : ''}>
          <span className="route-number">{i + 1}</span>
          <RouteStepIcon step={steps[step]} />
        </li>
      ))}
    </ol>
  );
}
