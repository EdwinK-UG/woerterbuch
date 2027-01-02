# Liv A1 visual practice · Review and continuation guide

**Recommendation** — Keep the feature opt-in while reviewing the German examples, checking the real course content and testing both native apps. Evaluate whether learners can answer new questions without the picture before expanding beyond A1.

- [Try the standalone demo](https://liv-german-practice.workspace-667280.chatgpt.site/) or [read the public report](https://liv-german-practice.workspace-667280.chatgpt.site/report). The standalone exercise includes a download for offline use. It runs independently of the course and its account system.
- [Start with word order](https://liv-german-practice.workspace-667280.chatgpt.site/#verb.second) or [compare position and direction](https://liv-german-practice.workspace-667280.chatgpt.site/#location.case). For a quick test on the default topic, choose **ist** four times, select **Show me**, replay the comparison and try two new sentences. Then reload and choose **sind** four times. The order of the examples should change.
- The review branch is `codex/liv-adaptive`. The web baseline is `79b029853d0e0b6c032111fa3ac2d7de2e560404`. The course feature defaults to off. Publishing the demo did not enable it for learners.

## What the tutor does

There is one contrast per A1 chapter. The catalog includes 30 contrasts, 60 illustrated examples and 240 German practice prompts with English and German guidance. The tutor uses a small local rule to spot a possible difficulty, then draws or animates a comparison on the device. The renderer uses a fixed set of scenes for objects, paths, grammatical roles and word groups. This avoids an inference charge per illustration and sending learner answers to a media service. Content, engineering and hosting still have costs. Free-form image generation, video synthesis and a persistent learner model are outside this implementation.

1. Collect first attempts during the current practice session. For supported graded items, both the expected word and the learner's choice must match the topic's two alternatives. The sentence identifies a distinct attempt. The intended rule excludes ambiguous fills, duplicate submissions, assisted responses, reveals, blanks and unrelated words. Voice input is outside the detector.
2. Two independent misses in the same direction suggest an example. Two in each direction give a neutral comparison. One in each direction is insufficient. Learners may request an example directly. Four short diagnostic prompts provide a path when the lesson lacks enough eligible questions.
3. A learner can dismiss or replay. The illustration disappears before the two fresh transfer questions. Extra practice awards no course points. There is no new grade submission.
4. An optional local review stores a due date by topic. It is due after 48 hours and expires seven days after scheduling. Expiry is checked when read. Test cancellation, completion and account changes. The standalone demo uses browser-local storage. In the course, saved reviews are scoped to the signed-in account. There is no reminder service or cross-device sync.

## Web entry points and source map

In an authorized checkout open `/?livVisuals=1#/g/3` for ordinary exercises or `/?livVisuals=1#/g/3/liv` for the Liv player. Put the flag before the hash. Remove the query flag and reload to turn the feature off. Existing access controls still apply. Also test the separate chapter 1 player and read-only feedback revisits.

| Location | What to inspect |
|---|---|
| [Catalog](../grammatik/liv-topics.json) | Version 2. Keep lesson file number, app chapter ID and displayed position distinct. Check chapters 4 and 5 closely. |
| [Grammar host](../grammatik/grammatik.js) | `mountVisual`, `observeVisual`, `visualReviews`, `openLiv`, normal grade and reveal paths, sign-in and sign-out. |
| [Practice module](../grammatik/mit-liv/liv-visual.mjs) and [styles](../grammatik/mit-liv/liv-visual.css) | Validation, evidence, local drawing, motion, dialog, focus, follow-up and review dates. |
| [Liv player](../grammatik/mit-liv/) | `app.js` and `boot.js` for chapter 1, `verbs.js` for the remaining chapters, `steps.js` for step answers, offers and recap. |
| [Automated tests](../tests/liv-visual.test.cjs) | Decision patterns, session isolation, assisted answers and chapter mapping. |
| [Demo builder](../tools/build-liv-practice.cjs) and [template](../tools/liv-practice.html) | Builds the self-contained HTML from the same web renderer and catalog. The public site is published separately. |
| [Asset versioning](../tools/version-assets.cjs) and [service worker](../sw.js) | Refresh asset versions after changes. Verify cold, cached and offline loading. Never cache private lesson responses for this feature. |

The two native branches have their own `LIV-VISUAL-PRACTICE.md` files. Compare the three copies of `liv-topics.json` byte for byte after content edits. The reviewed catalog's SHA-256 is `7d5ff896f102e01980dad4b5250539be71ad93cb8fdac2d65eeb99484905775e`.

## Reproduce the checks

Run from the web repository root with Node 24. The Playwright scripts also require Python, Playwright and Chromium. If using a system browser set the CHROMIUM environment variable to its executable path.

```sh
npm ci --ignore-scripts
node --test tests/liv-visual.test.cjs
npm run check
node tools/build-liv-practice.cjs > /tmp/Liv-A1.html
python tools/liv-qa/player.py
python tools/liv-qa/walkthrough.py
python tools/liv-qa/benchmark.py
```

The benchmark writes `liv-v2-timing.json` in the working directory. Keep it out of commits. If editing versioned assets, run `node tools/version-assets.cjs` before the final check.

At handoff, 507 web tests passed, eight asset-dependent tests skipped and 54 worker tests passed. The player test uses a fixture with the actual player. The standalone walkthrough exercises all 30 topics, switches languages and checks saving and cancelling. The decision suite covers 960 combinations of topic, answer pattern and follow-up order. These tests do not measure the frequency of eligible real course answers.

In headless Chromium at a 390 × 800 viewport, 120 warm measurements per condition gave the following 95th percentiles. Time starts on **Show me** after the catalog has loaded.

| Condition | Synchronous draw | Second animation frame callback |
|---|---:|---:|
| Unthrottled | 4.5 ms | 33.7 ms |
| 4× CPU throttling | 14.9 ms | 51.2 ms |

The second callback is a proxy for presentation. These measurements exclude loading, the rest of the animation and physical display latency. Measure cold and warm starts on phones before making a mobile latency claim.

## Shared scenarios

Topic 3 asks about a book, apples, balls and a bottle. Start each case in a fresh session. Use 0 for the first answer and 1 for the second.

| Choices | Expected outcome |
|---|---|
| 0110 | Four correct, ordinary review |
| 1010 | One miss per direction, ordinary review |
| 0010 | Only one plural miss, ordinary review |
| 0000 | Offer one cup followed by two |
| 1111 | Offer two cups followed by one |
| 1001 | Offer a neutral comparison |

For each offer, check dismissal, replay and removal of the illustration before the follow-up. Use **Show an example** for help without a diagnosis. Later questions must be different from immediate questions. Test an eligible single-gap exercise with the same expected answer on two different prompts. A duplicate check, a blank, a reveal, another wrong word outside the contrast or a hinted fill must not count as a new miss. Each topic handles a single contrast. No model calls, image API, microphone interaction or new grading endpoint is used.

The shared catalog contains 30 A1 topics with 8 prompts each. Prompt positions 0–3 are diagnostics, 4–5 test immediate transfer and 6–7 test later recall. Expected choice indices are 0,1,1,0,0,1,0,1. All clients vary the order of the follow-up pair. Compare this catalog with the other clients before shipping changes. The new content and translations still need a German teacher's review.

## Work for the next agent

1. **Review before editing.** Compare the full branch with the baseline. Record reproduction steps, severity and file and line references. Verify the feature-off path, existing lesson access, grading, feedback revisits, speaking sessions and levels beyond A1. Keep private lesson data and learner responses out of reports, logs and fixtures.
2. **Check real coverage.** With authorized course assets, count distinct eligible items per topic and direction. Flag chapters where two eligible misses cannot occur naturally and test the diagnostic fallback. Inspect false positives and ensure incorrect hints, repeated prompts and alternative correct answers cannot create misleading offers.
3. **Check learning quality.** Review each prompt, distractor, illustration and explanation for ambiguity, grammatical accuracy and A1 suitability. Have a German teacher validate the material. Check that new questions cannot be answered from visible pictures or a fixed answer pattern alone.
4. **Test the native apps and web accessibility.** Confirm catalog bundling and graceful fallback on missing data. Test small screens, text scaling, keyboard and screen reader focus, reduced motion, rotation, app backgrounding, account changes, offline recovery and the 48-hour and seven-day boundaries.
5. **Fix reproducible defects with regression tests.** Preserve catalog parity, account isolation and feature flags. Return a concise review with evidence, fixes, checks actually run, skipped checks, unresolved risks and a release recommendation per platform. Keep rollout separate from review. Any later study of immediate and delayed recall should use an approved measurement plan.
