import { useRef, useState } from 'react';
import { useCountdown } from './Countdown';
import { t } from '../texts';
import { RouteStepIcon } from './RouteStepIcon';

// Player taps steps to add them to the route, in order. Whatever's built is
// sent when time runs out.
export function RouteBuildBoard({
  steps,
  startedAt,
  timeLimitSec,
  onSubmit,
}: {
  steps: string[];
  startedAt: number | null;
  timeLimitSec: number;
  // Indexes into `steps`.
  onSubmit: (route: number[]) => void;
}) {
  const [route, setRoute] = useState<number[]>([]);
  const [submitted, setSubmitted] = useState(false);
  const routeRef = useRef(route);
  const submittedRef = useRef(false);
  routeRef.current = route;

  const submit = () => {
    if (submittedRef.current) return;
    submittedRef.current = true;
    setSubmitted(true);
    onSubmit(routeRef.current);
  };
  useCountdown(startedAt, timeLimitSec, submit);

  const add = (step: number) => !submitted && route.length < MAX_STEPS && setRoute([...route, step]);
  const removeAt = (at: number) => !submitted && setRoute(route.filter((_, i) => i !== at));

  return (
    <div className="route-board">
      <p className="hint">{t('boards.routeBuild.hint')}</p>
      <div className="route-steps">
        {steps.map((step, i) => (
          <button key={i} className="route-step-button" disabled={submitted} onClick={() => add(i)}>
            <RouteStepIcon step={step} />
          </button>
        ))}
      </div>

      <ol className="route-list">
        {route.length === 0 && <li className="empty">{t('boards.routeBuild.empty')}</li>}
        {route.map((step, i) => (
          <li key={i} onClick={() => removeAt(i)}>
            <span className="route-number">{i + 1}</span>
            <RouteStepIcon step={steps[step]} />
            {!submitted && <span className="route-remove">✕</span>}
          </li>
        ))}
      </ol>

      {!submitted && (
        <div className="btn-row">
          <button className="btn" disabled={route.length === 0} onClick={() => setRoute(route.slice(0, -1))}>
            {t('boards.routeBuild.undo')}
          </button>
          <button className="btn" disabled={route.length === 0} onClick={() => setRoute([])}>
            {t('boards.routeBuild.clear')}
          </button>
          <button className="btn btn-primary btn-lg" disabled={route.length === 0} onClick={submit}>
            {t('boards.routeBuild.done')}
          </button>
        </div>
      )}
    </div>
  );
}

const MAX_STEPS = 20;
