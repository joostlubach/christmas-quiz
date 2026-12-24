import { StoredImage } from './group-photo.store';

// The aspect ratio closest to the photo's, out of those Gemini can make, or
// undefined when it's not a readable JPEG (the phone always sends one).
export function aspectRatioOf(photo: StoredImage): string | undefined {
  const size = jpegSize(Buffer.from(photo.base64, 'base64'));
  if (!size) return undefined;
  const off = (ratio: string) => {
    const [w, h] = ratio.split(':').map(Number);
    return Math.abs(Math.log(size.width / size.height / (w / h)));
  };
  return [...RATIOS].sort((a, b) => off(a) - off(b))[0];
}

const RATIOS = ['1:1', '2:3', '3:2', '3:4', '4:3', '4:5', '5:4', '9:16', '16:9', '21:9'];

// Walks the JPEG's segments up to the frame header, which has the size.
function jpegSize(data: Buffer): { width: number; height: number } | null {
  if (data.length < 4 || data.readUInt16BE(0) !== 0xffd8) return null;
  let at = 2;
  while (at + 9 < data.length && data[at] === 0xff) {
    const marker = data[at + 1];
    const isFrame = marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker);
    if (isFrame) return { height: data.readUInt16BE(at + 5), width: data.readUInt16BE(at + 7) };
    at += 2 + data.readUInt16BE(at + 2);
  }
  return null;
}
