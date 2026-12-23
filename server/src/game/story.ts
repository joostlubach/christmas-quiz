import { readFileSync } from 'fs';
import { join } from 'path';
import { parse } from 'yaml';
import { Slide } from './types';

// A question's photos from story.yaml: the ones shown before it, and after its reveal.
export function story(key: string): { story: Slide[]; storyAfter: Slide[] } {
  const entry = STORY[key];
  return { story: (entry?.before ?? []).map(toSlide), storyAfter: (entry?.after ?? []).map(toSlide) };
}

function toSlide(entry: StoryEntry): Slide {
  return typeof entry === 'string' ? { imageUrl: entry } : { imageUrl: entry.image, caption: entry.caption };
}

// A photo path, or a photo with a caption.
type StoryEntry = string | { image: string; caption?: string };

const STORY: Record<string, { before?: StoryEntry[]; after?: StoryEntry[] }> =
  parse(readFileSync(join(__dirname, 'story.yaml'), 'utf8')) ?? {};
