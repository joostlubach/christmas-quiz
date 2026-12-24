import { readFileSync } from 'fs';
import { join } from 'path';
import { aspectRatioOf } from './aspect-ratio';
import { StoredImage } from './group-photo.store';

// Puts Penny Wise, baby Cheeses and Fairy Halsema into the group photo.
export async function addCharacters(photo: StoredImage): Promise<StoredImage> {
  const key = process.env.GEMINI_API_KEY;
  if (!key) throw new Error('GEMINI_API_KEY is not set');
  const models = [...new Set([process.env.GEMINI_IMAGE_MODEL ?? DEFAULT_MODEL, FALLBACK_MODEL])];

  const errors: string[] = [];
  for (const model of models) {
    try {
      return await generate(model, key, photo);
    } catch (error) {
      errors.push(`${model}: ${(error as Error).message}`);
    }
  }
  throw new Error(errors.join(' | '));
}

async function generate(model: string, key: string, photo: StoredImage): Promise<StoredImage> {
  const aspectRatio = aspectRatioOf(photo);
  const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
    body: JSON.stringify({
      contents: [
        {
          parts: [
            { text: PROMPT },
            inline(photo),
            ...REFERENCES.map((file) => inline({ mimeType: 'image/jpeg', base64: reference(file) })),
          ],
        },
      ],
      generationConfig: { responseModalities: ['IMAGE'], ...(aspectRatio ? { imageConfig: { aspectRatio } } : {}) },
    }),
  });
  if (!res.ok) throw new Error(`Gemini answered ${res.status}: ${(await res.text()).slice(0, 300)}`);

  const body = (await res.json()) as GeminiResponse;
  const image = body.candidates?.[0]?.content?.parts?.find((part) => part.inlineData)?.inlineData;
  if (!image) throw new Error(`Gemini sent no image (${body.candidates?.[0]?.finishReason ?? 'no candidates'})`);
  return { mimeType: image.mimeType, base64: image.data };
}

// Model IDs: https://ai.google.dev/gemini-api/docs/models
const DEFAULT_MODEL = 'gemini-nano-banana-3';
// For when the first one fails, e.g. because it's overloaded.
const FALLBACK_MODEL = 'gemini-3-pro-image';

const REFERENCES = ['penny-wise.jpg', 'cheeses.jpg', 'fairy.jpg'];

const PROMPT = `Image 1 is a group photo of friends at a Christmas party. Edit it so it looks like the same real photo, with three guests added:

1. Penny Wise, the drag queen from image 2 (the woman in the gold and purple royal gown with the crown, not the building), standing in the group and posing proudly for the camera.
2. Baby Cheeses, the newborn from image 3, swaddled in a white cloth, held in the middle of the group, in the arms of Penny Wise.
3. The woman from image 4, peeking in from a window in the background of the room, smiling, with a ring light glowing behind her, like in image 4.

Keep every person in image 1 exactly as they are: same faces, poses, clothes and positions. Keep the room, the framing and the aspect ratio of image 1. Match the lighting, perspective, focus and grain of image 1, so the result looks like one untouched photo.`;

function inline(image: StoredImage) {
  return { inlineData: { mimeType: image.mimeType, data: image.base64 } };
}

function reference(file: string): string {
  return readFileSync(join(__dirname, 'references', file)).toString('base64');
}

interface GeminiResponse {
  candidates?: {
    finishReason?: string;
    content?: { parts?: { text?: string; inlineData?: { mimeType: string; data: string } }[] };
  }[];
}
