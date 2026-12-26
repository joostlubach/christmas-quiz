---
name: build
description: Update the quiz app to match script.md (questions, wording, scoring, time limits, slides, acts) and regenerate script.pdf. Use for /sync-script, "update the app according to the script", "sync the script".
---

# Sync the app with script.md

`script.md` is the source of truth and is written by the user. Read it, change the app to match, and never edit `script.md` itself, except to point out problems to the user.

## Script format

1. `## Act N - Title`: an act. It maps to a category in `server/src/game/categories.ts` (`actN`, title just `Act N`; the rest of the heading is only for the script PDF).
2. A slide is a blockquote starting with `> **🖼️ Slide: <name>**`, followed by `> **Image:** ![<name>](web/public/images/<file>)`.
3. A question is a blockquote starting with `> **❓ Question: <title>**`, containing, in order:
   1. The long prompt: the opening paragraphs, read aloud by the host, never shown.
   2. `**Short:**`: the short text shown on phones.
   3. The options (a list, with `[correct]` on the right ones), a table, or no options at all for an estimation.
   4. Fields such as `**Question type:**`, `**Correct answer:**`, `**Correct answers:**`, `**Scoring:**` and `**Time limit:**`.
4. Everything else is spoken text for the host and doesn't go into the app.

## Where things go

1. `server/src/game/question-texts.yaml`: per question key, `title` (from the header), `host` (the long prompt, verbatim, blank lines kept with `|-`) and `player` (the Short line).
   1. Find a question's key by matching its title. A new question gets a new camelCase key.
2. `server/src/game/questions.sample.ts`: the questions in script order, with type, category (the act), options, correct answers, `timeLimitSec` and `points`.
   1. Pick the type from the format: four options with one correct → `multiple_choice`; several correct → `multi_select` (`perHit: true` for "N per correct answer", `allCorrectBonus` for a bonus); estimation → `number_guess` (`maxOff` = the distance at which it scores 0); hotels on a map → `price_map`; ordering steps with variants → `route_build`. A `**Question type:**` of Stop the clock → `stop_clock`; Pour → `pour`; Swipe → `swipe`; Taboo → `taboo` (consecutive ones are rounds of one block; a `**Quirk:**` with an extra answer that counts as no → `extraNo`).
   2. `points` is the maximum score, e.g. 200 per correct answer × number of correct answers.
   3. Keep data the script doesn't hold, such as map positions, `look: 'coffin'` and source comments.
3. `server/src/game/story.yaml`: the photos per question key.
   1. Slides between two questions in the same act go under `before` of the next question.
   2. Slides after the last question of an act, before the next `##` act heading, go under `after` of that question.
   3. Paths are `/images/<file>`, with the slide name as a comment. A slide with a `**Caption:**` becomes `- image: /images/<file>` with `caption: <caption>`.
   4. Slides that come after a question that isn't specced out go to the next specced-out question.
   5. Every question is followed by a slide. If the script has no slide directly after a question (before any spoken text), repeat the last slide before that question as the first item of its `after`, with `(repeated)` in the comment. Do this only in `story.yaml`, never in `script.md`. Drop the repeat once the script has a slide of its own there.
4. `server/src/game/categories.ts`: act titles (`Act N` only).

## Steps

1. Read `script.md` and all four files above.
2. Skip questions that aren't specced out: no options, no correct answer, or marked "Not specced out yet". Mention them to the user.
3. Make the changes. Don't touch the spoken text.
4. Check that every image a slide uses exists in `web/public/images`. Report missing ones; don't invent them.
5. Make sure a new question type or field you need is supported, or tell the user it isn't, rather than building a new question type unasked.
6. Run `npx tsc --noEmit -p server` and fix errors.
7. Run `just pdf` to regenerate `script.pdf`.
8. Report the changes per question as a numbered list, and anything in the script that looked like a mistake (e.g. a question in another language, mismatched numbers).
