# Audio sources

## Christmas music (generated)

Chiptune arrangements of public-domain carols, synthesized by
`tools/make-music.py` (`python3 tools/make-music.py web/public/audio`, needs
numpy and ffmpeg). Swap in your own mp3 under the same filename any time.

- `jingle-bells.mp3` -- lobby music, loops, main screen only
- `deck-the-halls.mp3` -- quiet music-box loop during the quiz, main screen only
- `we-wish-you.mp3` -- final results screen, played once, main screen only
- `jingle-bells-fast.mp3` -- main screen, when the last three questions start
- `sad-trombone.mp3` -- every phone except the winner's, at the end
- `ding.mp3` -- each coin dropped in the money vase

## From the Perugia quiz (source not recorded)

- `fidatidime.mp3`, `pedrope.mp3` -- the drag-count question's chant
- `funny-sting.mp3`

Soundboard reactions are spoken by the browser's voice (see `web/src/reactions.ts`).
