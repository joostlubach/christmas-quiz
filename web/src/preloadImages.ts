import { groupPhotoApi } from './api';

// Called when the big screen opens, so every slide is complete the moment it appears.
export function preloadImages() {
  __PUBLIC_IMAGES__.forEach(preload);
}

export function preloadGroupPhoto(version: number) {
  preload(groupPhotoApi.imageUrl(version));
}

function preload(url: string) {
  if (images.has(url)) return;
  const image = new Image();
  image.onerror = () => images.delete(url);
  image.src = url;
  images.set(url, image);
}

// Held on to, or the browser may drop them and ask the server again.
const images = new Map<string, HTMLImageElement>();
