import { useRef, useState } from 'react';
import { useCountdown } from './Countdown';
import { t } from '../texts';
import { RouteStepIcon } from './RouteStepIcon';
import { RouteTray, type TrayStep } from './RouteTray';
import './RouteBuildBoard.css';

// Player taps steps to add them to the route in the tray. Whatever's built is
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
  const [route, setRoute] = useState<TrayStep[]>([]);
  const [submitted, setSubmitted] = useState(false);
  const routeRef = useRef(route);
  const submittedRef = useRef(false);
  const nextId = useRef(0);
  routeRef.current = route;

  const submit = () => {
    if (submittedRef.current) return;
    submittedRef.current = true;
    setSubmitted(true);
    onSubmit(routeRef.current.map(({ step }) => step));
  };
  useCountdown(startedAt, timeLimitSec, submit);

  const add = (step: number) => {
    if (submitted || route.length >= MAX_STEPS) return;
    setRoute([...route, { id: nextId.current++, step }]);
  };

  return (
    <div className="route-board">
      <p className="hint">{t('boards.routeBuild.hint')}</p>
      <div className="route-steps">
        {steps.map((step, i) => (
          <button key={i} className="route-step-button" disabled={submitted} onClick={() => add(i)}>
            <RouteStepIcon step={step} />
            <span>{step}</span>
          </button>
        ))}
      </div>

      <div className="route-tray">
        {route.length === 0 ? (
          <p className="route-tray-empty">{t('boards.routeBuild.empty')}</p>
        ) : (
          <RouteTray steps={steps} route={route} locked={submitted} onChange={setRoute} />
        )}
        {!submitted && (
          <div className="route-tray-actions">
            <button className="btn" disabled={route.length === 0} onClick={() => setRoute(route.slice(0, -1))}>
              {t('boards.routeBuild.undo')}
            </button>
            <button className="btn" disabled={route.length === 0} onClick={() => setRoute([])}>
              {t('boards.routeBuild.clear')}
            </button>
            <button className="btn btn-primary" disabled={route.length === 0} onClick={submit}>
              {t('boards.routeBuild.done')}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

const MAX_STEPS = 20;
