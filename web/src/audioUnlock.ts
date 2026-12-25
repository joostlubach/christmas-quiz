import { audioContext } from './audio';

// iOS only lets an AudioContext start inside a real tap. A drag's touchend and
// pointerup don't count, so if the very first touch on a page is a drag (like
// after reloading straight into a drag question), nothing ever unlocks it --
// until some button gets tapped. So try on every touch-ish event there is,
// touchstart and pointerdown included: whichever this iOS version accepts wins.
// iOS also suspends the context again when the phone locks or the tab goes to
// the background, so keep listening rather than unlocking just once.
export function keepAudioUnlocked() {
  if (unlockInstalled) return;
  unlockInstalled = true;
  const unlock = () => {
    const context = audioContext();
    if (context.state === 'running') return;
    const source = context.createBufferSource();
    source.buffer = context.createBuffer(1, 1, 22050);
    source.connect(context.destination);
    source.start();
  };
  for (const type of ['touchstart', 'touchend', 'pointerdown', 'pointerup', 'mousedown', 'click', 'keydown']) {
    window.addEventListener(type, unlock, { capture: true, passive: true });
  }
}

let unlockInstalled = false;
