import { useEffect, useRef } from 'react';

// Takes the first press of Space for itself, so that only the next one advances the game.
export function useFirstSpace(onPress: () => void) {
  const latest = useRef(onPress);
  latest.current = onPress;

  useEffect(() => {
    let pressed = false;
    const onKey = (e: KeyboardEvent) => {
      if (e.code !== 'Space' || e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      // Holding it down doesn't count as the next press.
      if (pressed && !e.repeat) return;
      e.preventDefault();
      e.stopPropagation();
      if (pressed || e.repeat) return;
      pressed = true;
      latest.current();
    };
    // Capturing, to come before the host page's own handler.
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, []);
}
