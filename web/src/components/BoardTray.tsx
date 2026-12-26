import { ReactNode } from 'react';
import { useTextInputFocused } from '../hooks/useTextInputFocused';
import './BoardTray.css';

// At the bottom of the screen, with a board's buttons. `children` go above them.
// The board itself needs the class `tray-board`.
export function BoardTray({ actions, children }: { actions?: ReactNode; children?: ReactNode }) {
  // The on-screen keyboard would cover it, so meanwhile it sits below the input.
  const inline = useTextInputFocused();

  return (
    <div className={`board-tray ${inline ? 'inline' : ''}`}>
      {children}
      {actions && (
        // Keeps the input focused, or the button would move away mid-press.
        <div className="board-tray-actions" onMouseDown={(e) => e.preventDefault()}>
          {actions}
        </div>
      )}
    </div>
  );
}

// How far from the bottom of the screen a drag starts scrolling: just above the tray.
export const TRAY_SCROLL_ZONE = 95;
