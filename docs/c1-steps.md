# The guided C1 lesson

`#/g/<chapter>/learn` shows a C1 chapter in the rhythm of A1: one thing at a time, and the learner decides when it goes
on. It opens with an **overview** of the chapter: where to start or continue, the five steps, every section with a tick
once it is done, and all graded exercises. Every section of the film is one concept and has the same five steps:

1. **Watch** – the film stops after every idea. Its words stand beside it, with Again and Slowly.
2. **Understand** – how the structure is built, one line per tap, in new sentences.
3. **Remember** – the rule with sentences from the film to hear.
4. **Say it** – one sentence out loud.
5. **Practise** – one question, the film's own exercises, then the chapter's graded exercises.

"Further practice" collects what is left over. The full film and the full chapter stay at `#/g/<chapter>`.

The films run at 0.9 of the recorded speed until the learner chooses slow (0.75), calm (0.9) or normal (1). The choice is
kept on the device and holds for every C1 film, inside and outside the lesson. Who would rather watch a section in one go
switches off "Stop after every part"; the film then only takes a short breath after each idea.

| File (`grammatik/c1/`) | What is in it |
|---|---|
| `concepts.js` | per chapter: `[title, question with [right/other], graded exercises, hint after a wrong answer, rule]` |
| `steps.js` | per chapter: which of the film's ten exercises belong to which concept (`r`), the example sentences (`e`) and the sentence to repeat (`s`), only as line names and times |
| `explain.js` | per concept: the lines of "Understand", in English and German |
| `beats.js` | cuts a section of the film into ideas of a few seconds, always where a sentence ends |
| `tempo.js` | the speed of the films, the stop after an idea, and the speed button |
| `rounds.js` | reads the film's exercises, whatever kind of film they come from, and checks an answer |
| `film.js` | the film's frame: one player for the whole chapter; for the character scenes it also finds the picture of a sentence |
| `guide.js`, `guide.css` | the lesson page: overview, steps, navigation, the learner's place, Liv |
| `board.js` | how a sentence is set on the chalkboard |

**The sentences are private.** They come with the chapter's film when somebody opens it. This folder only points to them,
so never copy a sentence or an exercise of a film into these files or into a test.

## Changing something

- **A title, question, hint or rule:** change it in `concepts.js`. In a question the right answer stands first; the page
  mixes the order. The rule stands on its own card, so it must not talk about the question.
- **An explanation:** change it in `explain.js`. A concept is `[lead in English, lead in German, [German sentence, note in
  English, note in German], …]` with two to four lines. `*…*` marks the words that matter, `✗ ` at the beginning marks a
  typical mistake, which never comes first. One line shows one thing, and a note says why. Write sentences of your own:
  none from the film, from the concept's question or from an exercise, because that would give the answer away.
- **Where the film stops:** the ideas are worked out from the sentences and their times, so nothing has to be entered by
  hand. The limits for short and long ideas stand at the top of `beats.js`.
- **A film was cut anew:** the times in `steps.js` are seconds of the line (for chapter 413: seconds of the film). A
  sentence is `[line, German part of the line or -1 for the whole line, from, to]`.
- **A new kind of film** has to offer the functions listed at the top of `film.js`.
- **`tempo.js`, or a page inside a film's frame:** raise its `?v=` wherever it is loaded.
- Then run `node tools/version-assets.cjs` and `node --test tests/c1-guide.test.cjs`.

## Liv

She gets the rule and the example sentences of every concept as boards, and the step that is open
(`lessonContext` and `here` in `guide.js`). The answer of an open question or exercise never goes to her, and the page
holds back a board that would show it. When the step changes she is told; her window stays open for the whole chapter.
