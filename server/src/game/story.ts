import { readFileSync } from 'fs';
import { join } from 'path';
import { parse } from 'yaml';
import { Slide } from './types';

// A question's slides from story.yaml: the ones told before it, and after its reveal.
export function story(key: string): { story: Slide[]; storyAfter: Slide[] } {
  const entry = STORY[key];
  return { story: (entry?.before ?? []).map(toSlide), storyAfter: (entry?.after ?? []).map(toSlide) };
}

function toSlide({ text, image, subtitle }: StorySlide): Slide {
  return { text, ...(image ? { imageUrl: image } : {}), ...(subtitle ? { subtitle } : {}) };
}

interface StorySlide {
  text: string;
  image?: string;
  subtitle?: string;
}

const STORY: Record<string, { before?: StorySlide[]; after?: StorySlide[] }> =
  parse(readFileSync(join(__dirname, 'story.yaml'), 'utf8')) ?? {};
