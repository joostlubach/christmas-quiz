import { readFileSync } from 'fs';
import { join } from 'path';
import { parse } from 'yaml';
import { GroupPhotoStep, Slide } from './types';

// A question's photos from story.yaml: the ones shown before it, and after its reveal.
export function story(key: string): { story: Slide[]; storyAfter: Slide[] } {
  const entry = STORY[key];
  return { story: (entry?.before ?? []).map(toSlide), storyAfter: (entry?.after ?? []).map(toSlide) };
}

function toSlide(entry: StoryEntry): Slide {
  if (typeof entry === 'string') return { imageUrl: entry };
  if ('groupPhoto' in entry) return { imageUrl: GROUP_PHOTO_URL, caption: entry.caption, groupPhoto: entry.groupPhoto };
  return { imageUrl: entry.image, caption: entry.caption };
}

// A photo path, a photo with a caption, or a group photo slide.
type StoryEntry = string | { image: string; caption?: string } | { groupPhoto: GroupPhotoStep; caption?: string };

const GROUP_PHOTO_URL = '/api/group-photo/image';

const STORY: Record<string, { before?: StoryEntry[]; after?: StoryEntry[] }> =
  parse(readFileSync(join(__dirname, 'story.yaml'), 'utf8')) ?? {};
