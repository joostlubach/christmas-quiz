import { useEffect, useRef } from 'react';

// Takes the first press of Space for itself, so that only the next one advances the game.
// Until `ready`, Space does nothing at all.
export function useFirstSpace(ready: boolean, onPress: () => void) {
  const latest = useRef({ ready, onPress });
  latest.current = { ready, onPress };

  useEffect(() => {
    let pressed = false;
    const onKey = (e: KeyboardEvent) => {
      if (e.code !== 'Space' || e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      // Holding it down doesn't count as the next press.
      if (pressed && !e.repeat) return;
      e.preventDefault();
      e.stopPropagation();
      if (pressed || e.repeat || !latest.current.ready) return;
      pressed = true;
      latest.current.onPress();
    };
    // Capturing, to come before the host page's own handler.
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, []);
}
