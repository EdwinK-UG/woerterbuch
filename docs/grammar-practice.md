# Grammar practice from A2 to C1

The 169 grammar chapters cover A2 (20), B1 (35), B2 (66) and C1 (48). Each chapter has three readings attached to specific explanation sections and three listening stories after the exercises. Each reading has a comprehension check. Each listening story unlocks two oral questions and an optional transcript after playback. Learners can say the answer, optionally record it, then choose a response and compare it to the recorded model.

## Finding a lesson

The app uses stable lesson IDs in URLs and the course number on screen. For instance, A2 chapter 31 has ID 13. In the textbook, open `#/g/13/lesen2` for the second reading, `#/g/13/lesen` for the next reading or `#/g/13/hoeren` for listening. These routes use normal chapter access checks. Leaving the player returns to the relevant textbook section or the end of the chapter.

The standalone activity picker at `grammatik/leseraum/index.html?lesson=13&practice=read` contains only the public practice texts, artwork and recordings. It can also open with `practice=listen`. It does not fetch the protected textbook. Its progress is stored separately from the app. The embedded reader follows the host’s English or German interface. The standalone picker defaults to English. Add `&lang=de` for German controls and instructions. The practice texts, questions, choices and model answers stay in German. Slower playback applies to course audio only. Learners always hear their own recording at its original speed.

## Editing content

- `grammatik/leseraum/course.js` lists the level, display number, chapter title, three one-based section numbers, reading titles and six illustration names in reading and listening order. Pick scenes by context, including the depicted action. Check for a visual giveaway in listening questions. Keep the six choices distinct and preserve these editorial selections when updating the catalogue.
- Each `grammatik/leseraum/texts/<id>.txt` has six pipe-delimited lines. The first three contain the explanation section, title, grammar focus, text, question, correct choice and two alternatives. The final three contain a title, listening passage and two sets of four fields. Each set contains the oral question, model answer and two alternatives. The player varies the position of the correct choice.
- `parse.mjs` splits sentences at punctuation followed by whitespace. Check abbreviations and sentence boundaries against the exported script. Keep the section indexes and reading titles synchronized with the catalogue.
- The A1 and A2–C1 players share `grammatik/mit-liv/reader.js`. A1 has its own media and content. Its voice export is documented in [Read and listen with Liv](a1-reading.md).

## Voice and timing

The temporary German voice is [Piper Thorsten medium](https://huggingface.co/rhasspy/piper-voices/tree/main/de/de_DE/thorsten/medium) from the CC0 Thorsten dataset. Rendering was local, at 22.05 kHz mono with noise scale 0.47 and noise width 0.295. Length scales are 1.12 for A2, 1.075 for B1, 1.04 for B2 and 1.018 for C1. Each sentence was rendered separately and joined with pauses before MP3 encoding at 48 kbps. The app requires no speech service credentials.

1. Export the 3,042 recording cues with `node tools/grammar-practice-audio.mjs > /tmp/practice.json`. Append one or more levels to the command before redirection to limit the export.
2. Keys match filenames in `assets/lesen-kurs/` without the extension. Each lesson has three reading tracks (`13-r1`), three listening tracks (`13-l1`), six questions (`13-l1q0`) and six model answers (`13-l1a0`). Questions and models start at index zero. Each value is the list of lines to speak, in order.
3. Replace the corresponding MP3s and update the sentence starts in `grammatik/leseraum/timing.js` for every recorded passage. Use seconds, starting with zero, and include pauses. Preserve track IDs. Check sentence jumps and highlighting against the new audio.
4. Bump the affected file versions in the player, regenerate shell versions with `node tools/version-assets.cjs`, then run `node tests/grammar-practice.test.cjs` and `npm run check`. Check the textbook links, mobile controls, audio, question flow and progress after reloading. The embedded player expects HTTP range support for seeking. The standalone player buffers only the current passage to support static hosting.

## Progress and privacy

The app stores a local progress record per learner and lesson. No practice attempt enters course grading. Microphone access starts on request and the recording stops within 20 seconds. Learners can play and delete the temporary recording on their device. It is discarded on a new recording, changing questions or leaving. Speaking practice includes a self-check and comprehension choices. It does not assign a pronunciation score.
