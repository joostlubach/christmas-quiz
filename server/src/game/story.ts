import { readFileSync } from 'fs';
import { join } from 'path';
import { parse } from 'yaml';
import { Slide } from './types';

// A question's photos from story.yaml: the ones shown before it, and after its reveal.
export function story(key: string): { story: Slide[]; storyAfter: Slide[] } {
  const entry = STORY[key];
  return { story: (entry?.before ?? []).map(toSlide), storyAfter: (entry?.after ?? []).map(toSlide) };
}

function toSlide(imageUrl: string): Slide {
  return { imageUrl };
}

const STORY: Record<string, { before?: string[]; after?: string[] }> =
  parse(readFileSync(join(__dirname, 'story.yaml'), 'utf8')) ?? {};
