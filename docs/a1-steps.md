# The step lessons of A1

Each of the 30 guided A1 chapters opens with a lesson in small steps: `grammatik/mit-liv/schritte/<chapter>.js`. The learner decides when to go on. The films, games and exercises remain available behind it.

## A chapter

`LivSteps[n] = {title, lead, reading, shots, clips}` with seven clips. A clip is one idea: `{de, en, art, steps}`, and its last step is `keep`.

| Step | What the learner does |
|---|---|
| `say` | sees the picture, hears the sentence, says it |
| `ear` | hears a sentence and picks the matching picture or text |
| `gap` | picks the missing word |
| `build` | puts the sentence together |
| `you` | says something true about themselves |
| `keep` | sees what stays: a few forms, one short rule, optional `more` |

Every wrong choice in `ear` and `gap` has its own hint in `fb`. `build` has one hint. `tests/a1-steps.test.cjs` checks this for all chapters.

## Sound and pictures

Sound is a cut `[recording, from, to]` in seconds from the existing narration, so no new recordings are needed. The server must support byte ranges. "Slowly" plays at 0.72 speed.

A picture is one line: `place+weather | person movement@x | thing@x,y,height | !tag@person`. `steps-scenes.js` draws it, `steps-props.js` holds the things and `spiel/` the rendered movements of the cast. Things held in a hand sit at y 440 to 450. Water covers `see` and the left part of `fest`, so nobody stands there.

## The order of the chapters

An A1 chapter has two numbers. The file number (`fileNo` in `grammatik.js`: `schritte/6.js`, `short/journey6.webp`, `LivSteps[6]`, the film) never changes. Its place in the course is what learners see (`gNo`, from `A1_WAY`). To move a chapter, change `A1_WAY` and `GROUPS` together, then run `npm run assets` for the public pages. Addresses and saved progress use the lesson id, so both survive a move.

- **Scenes that wait.** A scene that needs a later topic is listed in `livLater` as `{file:{scene:file of the later chapter}}`. In its own chapter it shows "Later, in Chapter …" and is not needed to finish. In the later chapter it comes back at the end, with its own recording.
- **Fixed phrases.** `"one":1` on a step says "Learn this as one piece." for everyday sentences that use grammar from later chapters.

## Always a way on

An open exercise shows a pale "Next", a practice task shows "Skip for now". Neither counts the exercise as solved.

## Help: "How does this work?"

`help.js` works without a tutor, a key or an account. It reads the open exercise from the page each time, so a changed sentence, another order or a new chapter needs no change in the help.

- The button says what to do and shows a made-up example of the same kind. The example never uses the learner's own answer.
- Chapter 1 has its own examples in `schritte/hilfe-1.js`. The other chapters take theirs from another scene of the same lesson. Matching and case-marking exercises have theirs in `schritte/hilfe-mehr.js`: they name a sentence of the lesson and borrow its picture and its sound. An example that repeats a question, an answer or a marked group of the open exercise is left out.
- An example: `{id, form, sort, de, en, au, shot, opts, clue, why}`. `*word*` is the missing word. `au` names a recording by its id and plays it whole. `in` says who is talking when the exercise shows that in brackets. `sort(line, right)` finds out from the sentence itself what an exercise teaches.
- `guard.js` decides whether a text gives the answer away. `tests/a1-help.test.cjs` checks every step exercise of every chapter, and that the help follows a lesson that was changed.

## The place for a tutor

`grammatik/mit-liv/tutor.js` is the only connection. `LivTutor.attach({name, talk, onEvent})` brings the tutor in: every "Talk to Liv" button appears and calls `talk`. Without a tutor there is no such button.

- `LivTutor.here`: chapter, scene, step, sentence, speaker, what the picture shows, rule. `here.exercise` is the open exercise with its choices and a safe example, never with the solution. A listening story stays hidden until it was heard.
- `LivTutor.lesson()`: the chapter as `{cards, rows}`, read from the lesson when it is asked for.
- `LivTutor.board([...])` shows slides with picture and sound. `show('c2s1')`, `play()`, `slowly()`, `next()`, `back()`, `scene(3)`, `hint('…')` steer the lesson.
- `LivTutor.leaks(text)` tells whether a reply would solve the open exercise. `LivTutor.secret` is only for that check and never belongs in a prompt.

## The voice call (all 30 chapters)

`livVoice()` in `grammatik.js` gives every A1 lesson the addresses of the voice service, so everybody sees “Talk to Liv”. Without an account the panel asks to sign in. Without a code it asks once whether the person is 18 or older (`askAge()` in `live-call.mjs`), and the service remembers the answer. `LivTutor.voice(host, page)` then loads `live-call.mjs`. The voice service checks every call again itself. A code only changes the voice (ElevenLabs instead of Microsoft) and skips the question, so codes are for adults only. People under 18 need a parent’s agreement. The service says from which age on that is possible (`LIV_CHILD_FROM`, now 16). Younger children stay out until OpenAI has approved zero data retention.

`live-context.mjs` turns the open lesson into what the call may know: one line about the screen (at most 235 characters) and an index of all scenes, then the film clips. Scene 3 and clip 3 mean the same topic. A reply that would solve the open exercise is stopped before it is heard, and the example appears on the board instead. While a lesson recording plays, the microphone sends nothing.

Microphone, consent, cost limits and the model itself belong to the tutor, not to the lesson.

How the call listens and shows (`live-class.mjs`, `live-slides.mjs`, `live-pack.mjs`, for A1 and C1):

- **The learner speaks first.** The microphone runs from the tap on. Up to about five seconds that are spoken before the line is open are kept and sent afterwards. The service says hello only after a while of silence. The introduction starts with its button or when somebody asks for it.
- **Her volume never changes** because of a sound. Only the message `interrupt` stops her, and the service sends it when words were meant for her.
- **Slides:** a picture's files are fetched one after the other during the call (`fetchAhead`, `LivStage.files`), and a picture that is not complete yet shows its sentence first. When an interruption cuts off a planned slide, the page reports what is really on the screen (`explainView`).
- **C1:** every section has the rule board (`c3r`) and the board with its idea line by line (`c3m`, from `c1/explain.js`). Sentences there have no picture, so they are shown without an empty frame.
- **Slides that Liv writes:** a message `board` with `rows` (`[[German, meaning], …]`, at most three, key `w1`, `w2`, …) puts up a sentence that no board of the chapter has. `*word*` is marked, `✗` stands before something wrong.
