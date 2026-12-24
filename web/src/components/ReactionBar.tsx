import { useRef, useState } from 'react';
import { api } from '../api';
import { useTextInputFocused } from '../hooks/useTextInputFocused';
import { canReact, REACTIONS } from '../reactions';
import { ReactionKind, RoomStatus } from '../types';

const COOLDOWN_MS = 1200;

// At the bottom of the player's screen; slides out of view where reacting isn't allowed.
export function ReactionBar({
  playerId,
  playerToken,
  status,
}: {
  playerId: string;
  playerToken: string;
  status: RoomStatus;
}) {
  const [coolingDown, setCoolingDown] = useState(false);
  const shown = canReact(status);
  const disabled = coolingDown || !shown;
  // Keeps the same buttons while sliding away.
  const offeredFor = useRef(status);
  if (shown) offeredFor.current = status;
  const keyboardShown = useTextInputFocused();

  const react = (kind: ReactionKind) => {
    if (disabled) return;
    setCoolingDown(true);
    setTimeout(() => setCoolingDown(false), COOLDOWN_MS);
    api.react(playerId, playerToken, kind).catch(() => {});
  };

  if (keyboardShown) return null;

  return (
    <div className={`reaction-bar ${shown ? '' : 'away'}`}>
      {REACTIONS.filter((r) => !r.offered || r.offered(offeredFor.current)).map((r) => (
        <button key={r.kind} className="reaction-btn" disabled={disabled} onClick={() => react(r.kind)}>
          <span className="reaction-emoji">{r.emoji}</span>
          {r.label}
        </button>
      ))}
    </div>
  );
}
