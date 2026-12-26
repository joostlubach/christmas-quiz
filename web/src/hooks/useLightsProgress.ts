import { useEffect, useSyncExternalStore } from 'react';
import { preloadProgress } from '../preloadImages';
import '../lightsProgress.css';

// Switches on the string of lights, left to right, as the images come in.
export function useLightsProgress() {
  const done = useSyncExternalStore(preloadProgress.subscribe, preloadProgress.done);
  const share = done / preloadProgress.total;
  useEffect(() => {
    document.documentElement.style.setProperty('--lights-on', String(share));
  }, [share]);
}
