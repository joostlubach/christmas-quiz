import { avatarSrc } from '../avatar';
import { Candidate } from '../types';
import { SortableTray } from './SortableTray';
import './TopFiveTray.css';

// The top five so far, best one first, with numbered spots for the rest.
export function TopFiveTray({
  candidates,
  picks,
  size,
  locked,
  onChange,
}: {
  candidates: Candidate[];
  // Indexes into `candidates`.
  picks: number[];
  size: number;
  locked: boolean;
  onChange: (picks: number[]) => void;
}) {
  return (
    <SortableTray
      className="top-five-tray"
      items={picks.map((id) => ({ id }))}
      locked={locked}
      onChange={(items) => onChange(items.map(({ id }) => id))}
      renderItem={({ id }) => (
        <>
          <img src={avatarSrc(candidates[id].avatar)} alt="" className="avatar-img" />
          <span>{candidates[id].name}</span>
        </>
      )}
    >
      {Array.from({ length: size - picks.length }, (_, i) => (
        <li key={`spot-${i}`} className="top-five-spot">
          {picks.length + i + 1}
        </li>
      ))}
    </SortableTray>
  );
}
