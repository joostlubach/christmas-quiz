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
  if (typeof entry === 'string') return { imageUrl: entry };
  if ('groupPhoto' in entry) return { imageUrl: GROUP_PHOTO_URL, caption: entry.caption, groupPhoto: true };
  return { imageUrl: entry.image, caption: entry.caption };
}

// A photo path, a photo with a caption, or the group photo.
type StoryEntry = string | { image: string; caption?: string } | { groupPhoto: true; caption?: string };

const GROUP_PHOTO_URL = '/api/group-photo/image';

const STORY: Record<string, { before?: StoryEntry[]; after?: StoryEntry[] }> =
  parse(readFileSync(join(__dirname, 'story.yaml'), 'utf8')) ?? {};
