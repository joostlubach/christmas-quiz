import { useState } from 'react';
import { api } from '../api';
import { useTextInputFocused } from '../hooks/useTextInputFocused';
import { GameMode } from '../gameMode';
import { REACTIONS } from '../reactions';
import { ReactionKind } from '../types';

const COOLDOWN_MS = 1200;

// Fixed to the bottom of the player's screen for the whole game.
export function ReactionBar({
  playerId,
  playerToken,
  mode,
}: {
  playerId: string;
  playerToken: string;
  mode: GameMode;
}) {
  const [coolingDown, setCoolingDown] = useState(false);
  const disabled = coolingDown || mode === 'story';
  const keyboardShown = useTextInputFocused();

  const react = (kind: ReactionKind) => {
    if (disabled) return;
    setCoolingDown(true);
    setTimeout(() => setCoolingDown(false), COOLDOWN_MS);
    api.react(playerId, playerToken, kind).catch(() => {});
  };

  if (keyboardShown) return null;

  return (
    <div className="reaction-bar">
      {REACTIONS.filter((r) => !r.modes || r.modes.includes(mode)).map((r) => (
        <button key={r.kind} className="reaction-btn" disabled={disabled} onClick={() => react(r.kind)}>
          <span className="reaction-emoji">{r.emoji}</span>
          {r.label}
        </button>
      ))}
    </div>
  );
}
