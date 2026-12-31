# Read and listen with Liv

These activities belong to the first two guided A1 chapters. The chapter 1 photo booth has seven readings and the chapter 2 kitchen has six. A teaching clip opens the matching reading. The welcome screen starts with the first unfinished reading. Each chapter also has three listening stories with two spoken questions each.

## Content and sound

The original German texts in `grammatik/mit-liv/readings.js` follow the order of the teaching clips. Reading checks use a zero-based `right` index. Each listening question lists the prompt, model answer and two distractors. The player rotates the choices.

The 43 static MP3s in `assets/lesen-a1/` contain only these new exercises. They use Sarah – Storyteller, a native Standard German voice from ElevenLabs, with Eleven Multilingual v2, language de, and speed 0.87. The app has no ElevenLabs key or runtime synthesis dependency. Existing lesson grants, film recordings and course exercises continue to come from the host.

- `1-r3.mp3` is chapter 1, reading 3.
- `2-l1.mp3` is chapter 2, listening story 1.
- `2-l1q0.mp3` and `2-l1a0.mp3` are its first question and model answer. Question indexes start at zero.

When a passage changes, record the exact lines joined by one space. Update `line-times.js` with the start time in seconds of the first character of each line from the recording's alignment. Keep one contiguous track per passage. Serve MP3s with HTTP byte range support so learners can replay from a specific line.

## Progress and privacy

The chapter's existing per-learner state stores progress under `reader`. Listening questions and transcripts unlock when the track ends. Correct checks count only in this activity. No attempt is sent to course grading.

Microphone capture is optional, starts only on request and stops after 20 seconds at most. A temporary local audio URL allows comparison with the model. The recording is discarded on deletion, re-recording, changing questions or leaving the activity. Browsers without a usable microphone still offer oral prompts, answer choices and recorded models. Speech is not scored automatically.

## Verification

Run `node tests/a1-reader.test.cjs` for the activity flow and media coverage, and `npm run check` for the full suite. Test playback, line highlighting, transcript disclosure, optional recording and resume on both chapter routes, `#/g/1/liv` and `#/g/2/liv`.
