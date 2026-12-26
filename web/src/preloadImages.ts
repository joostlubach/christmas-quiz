import { groupPhotoApi } from './api';

// Called when the big screen opens, so every slide is complete the moment it appears.
export function preloadImages() {
  __PUBLIC_IMAGES__.forEach((url) => preload(url, () => settle(url)));
}

export function preloadGroupPhoto(version: number) {
  preload(groupPhotoApi.imageUrl(version));
}

// How far preloadImages is, for useSyncExternalStore.
export const preloadProgress = {
  total: __PUBLIC_IMAGES__.length,
  done: () => settled.size,
  subscribe(listener: () => void) {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  },
};

function preload(url: string, onSettled?: () => void) {
  if (images.has(url)) return;
  const image = new Image();
  image.onload = () => onSettled?.();
  image.onerror = () => {
    images.delete(url);
    onSettled?.();
  };
  image.src = url;
  images.set(url, image);
}

function settle(url: string) {
  settled.add(url);
  listeners.forEach((listener) => listener());
}

// Held on to, or the browser may drop them and ask the server again.
const images = new Map<string, HTMLImageElement>();
// Failed ones count too, or the last lights would never go on.
const settled = new Set<string>();
const listeners = new Set<() => void>();
