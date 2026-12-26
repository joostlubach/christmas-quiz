import { RouteStepIcon } from './RouteStepIcon';
import { SortableTray, type TrayItem } from './SortableTray';

// The route so far, as icons.
export function RouteTray({
  steps,
  route,
  locked,
  onChange,
}: {
  steps: string[];
  route: TrayStep[];
  locked: boolean;
  onChange: (route: TrayStep[]) => void;
}) {
  return (
    <SortableTray
      className="route-tray-list"
      items={route}
      locked={locked}
      onChange={onChange}
      renderItem={({ step }) => <RouteStepIcon step={steps[step]} />}
    />
  );
}

// The id tells apart steps that are used more than once.
export interface TrayStep extends TrayItem {
  step: number;
}
