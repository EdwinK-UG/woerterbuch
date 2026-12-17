# Deutschklinik

Primary website: https://deutschklinik.com/ . The root CNAME file configures the GitHub Pages custom domain. Cloudflare DNS points the apex and www to GitHub Pages; GitHub redirects www and the old Pages URL to the primary domain. Worker allowed origins include the new domain and the old origin during transition; its SITE_URL must point to the new root. Supabase Auth Site URL and allowed redirects must include the new domain. Users sign in again on the new origin to restore cloud-saved work.

A static German-learning site with a dictionary, vocabulary topics, grammar exercises, flashcards, practice games and school accounts.

The browser runs plain JavaScript. GitHub Pages serves the files. Supabase provides authentication, database permissions and account storage. The separately deployed Cloudflare Worker supplies AI, photo and welcome-email functions.

## Develop and verify

Use Node 24 and Python 3. Node 24 is what CI runs, and the `.nvmrc` file pins it (`nvm use` picks it up). Older versions can fail: Node 18.8, for example, cannot read the JSON import syntax in `worker/src/english.js`, so the syntax test fails there. Check with `node --version` before running `npm run check`.

```sh
npm ci --ignore-scripts
npm run check
python3 -m http.server 8765 --bind 127.0.0.1
```

Open `http://127.0.0.1:8765/`. The default local preview allows public reads. Account writes, uploads, live-game connections and AI generation require isolated staging configuration.

Copy `config.local.example.json` to the ignored `config.local.json`. Supply a separate staging Supabase URL, its public browser key and a staging Worker URL. Keep both URLs different from production. The staging configuration enables local account tests after validation. Deploy staging services and configure their allowed origins first.

The automated tests run in a simulated browser, local PostgreSQL via PGlite, and disposable SQLite. Auth, AI and SMTP are mocked. A production database or real learner account is unnecessary for these checks. GitHub runs the same check command on pushes and pull requests.

After changing JavaScript or lesson content, run `npm run assets` before committing. It generates the exercise catalog and content-based asset versions. CI detects stale generated files.

Search engines cannot index the app's `#/` addresses, so `tools/build-public-pages.cjs` (part of `npm run assets`) writes static course pages to `lernen/` and lists them in `sitemap.xml`. Each chapter page shows the public title, level and exercise count plus a summary from `content/public-pages.json`, and links into the app. It reads no private lesson text. When you add a chapter, add its summary there; until then the page uses a short default. `robots.txt` keeps tooling and documentation folders out of search results.

## Find the code

| File or folder | Responsibility |
| --- | --- |
| `index.html` | Page shell, navigation, dictionary, account synchronization and games |
| `konto.js` | Enrollment, schools, invitations, dashboards and settings |
| `grammatik/grammatik.js` | Shared lesson renderer and practice result synchronization |
| `.local/lessons/k*.js` (private, ignored) | Individual lesson sources |
| `supabase/functions/lessons/` | Server checks enrolment before sending lesson code |
| `grammatik/catalog.js` | Generated exercise IDs and titles for progress and assignments |
| `js/` | Rendering safety, message validation, save merging and shared pages |
| `config.js` | Public service addresses and the local preview guard |
| `supabase/migrations/` | Additive database upgrades |
| `worker/` | Worker source, migrations, isolated tests and example configuration |
| `tools/vocabulary/` | Portable vocabulary authoring tools |
| `tests/` | Regression and permissions checks |

Grammar covers A1, A2 and B1. Vocabulary currently has 16 A1, 13 A2, 10 B1 and 13 C1 topics. B2 is shown as coming soon.

## Database rollout

For a fresh staging project, apply `supabase_setup.sql` followed by `accounts_setup.sql`.

For an existing database matching the reviewed baseline commit `898b89a`, apply these migrations in order after checking the installed schema and taking a restorable backup.

1. `supabase/migrations/20261102_school_security.sql`
2. `supabase/migrations/20261102_study_data.sql`
3. `supabase/migrations/20261102_practice_results.sql`

The school upgrade stops if existing class references cross school boundaries. Inspect the records with the school before correcting them. Details and local tests are in `docs/school-security-rollout.md`.

The study-data upgrade adds preferences and revision checks. Practice results gain stable attempt IDs and a permission-preserving summary function. Apply the migrations before releasing the updated site. An old database leaves account edits pending in the device cache and displays a synchronization error.

Validate Auth confirmation, password reset, custom SMTP, allowed redirects, Storage and Realtime settings in staging. Database source and local tests do not establish the hosted project's settings.

For hosted welcome delivery, store the Worker's `WELCOME_HOOK_SECRET` in Supabase Vault as `deutschklinik_welcome_hook`, then apply `supabase/migrations/20261102_welcome_delivery.sql`. This enables pg_net and queues a small confirmation event asynchronously. It sends only the account ID, email address and confirmation time to the existing Worker. It never sends the Auth row's password hash or tokens. Trigger permissions exclude browser callers. Browser sign-in remains a fallback if the initial notification cannot be queued. See the [Supabase webhook](https://supabase.com/docs/guides/database/webhooks) and [Vault](https://supabase.com/docs/guides/database/vault) documentation.

The dictionary corrections in `tools/dictionary-corrections.json` record their sources. Run `npm run dictionary:correct` after a source rebuild to reapply them. It preserves entry order and saved-word aliases across the split and legacy data files. Asset versions follow the actual file contents. Game interface strings live in `js/game-i18n.js`; authored questions, dictionary meanings and German lessons retain their own language.

## Worker and site release

Follow `worker/README.md` for D1 migration, quotas, Auth verification, editorial publishing, welcome queue and mail secrets. Existing AI entries move into the draft queue until reviewed.

Run `npm run check`, review the site at phone and tablet widths, apply validated database upgrades, and then publish the site and Worker through their normal release processes. Reopen older tabs after a release so they load the same asset versions. Hosted-service checks remain a separate release step.

### Native apps

The iPhone app (and later Android) uses the same Supabase project and Worker. Browsers prove they are the site by `Origin`; the apps send no `Origin` but `X-Deutschklinik-Client: ios/<version>` (or `android/…`). The Worker, `owner-accounts` and `delete-account` accept either. A page on another site can't send that header without a CORS preflight, which they refuse for unknown origins. `delete-account` lets a signed-in user delete their own account after typing its email (founders can't, nor school owners whose school still has members). `learner_places` holds where each learner stopped (chapter and exercise or section); the grammar pages and the apps both write it and show a "Weitermachen" card, and the newest place wins.

## Dictionary English, audio and pictures

- **English:** every dictionary meaning and example has English in `content/english/00.json` … `ff.json`, keyed by the entry's source fingerprint. They are made with `tools/dictionary-english-build.cjs`, which runs on Azure, and the page reads them before asking the Worker.
- **Media hosting:** audio and pictures live in the public R2 bucket `deutschklinik-media`, served at `https://media.deutschklinik.com`.
- **German audio:** `tools/dictionary-audio.cjs` records it with Azure Speech, voice Seraphina, for every headword and example sentence. Add `--online` to skip every clip that `media.deutschklinik.com` already serves, so nothing live is paid for twice. `--provider polly` records with Amazon Polly (voice Vicki, key in `.env.aws`) instead; the page plays Seraphina first, then Vicki, then the browser voice. Each clip is named after `sha256(voice + "\n" + text)`, so the page finds a clip from its text alone. Single words try the Wikimedia Commons recording first, then our clip, then the browser's voice.
- **Pictures:** `tools/gemini-images.cjs` makes them through the Gemini web app, at up to 90 a day from a LaunchAgent on the authoring Mac. `pics/index.json` maps headwords to pictures; the page caches it for an hour, so new pictures appear without a release.
- **Uploading:** `tools/upload-media.cjs --audio` / `--pictures` uploads with wrangler's login. It remembers what it has sent in `.local/media-uploaded.txt`.
- **Not on GitHub:** recordings, originals and API keys stay in ignored `.local/` and `.env.azure*` files.

## Content and recovery

Generate vocabulary from private reviewed inputs using `tools/vocabulary/README.md`. The authoring backup delivered with this review preserves the selected inputs and example corpus. A restored copy rebuilt all 52 vocabulary topics byte for byte after three existing English sentence choices were pinned in the family topic.

The current dictionary text is due to be replaced with openly licensed sources. Do not expand its publication (for example as search-indexed word pages) before then. Keep Wiktionary, Tatoeba and image/audio attribution with generated lessons. Fluency, translation quality and level suitability need editorial review.

The service worker caches the page shell. The dictionary search page offers an explicit offline download. Lessons require an online connection and, unless open access is on, an account with a current enrolment check. The release deletes the old public lesson cache. A signed-in account's pending saves stay in its own local cache after sign-out. Browser storage can be cleared or evicted, so synchronize before moving devices.

## Private lessons

Lesson source files are no longer published through GitHub Pages. Restore the private lesson archive into `.local/lessons/`, or set `LESSON_SOURCE_DIR` to its location. `npm run lessons:bundle` checks all ready sources against the public exercise catalog and builds `.local/lesson-bundle/lessons.json`. Deploy that file with `supabase/functions/lessons/index.ts` and `handler.mjs` as the `lessons` Edge Function, keeping JWT verification enabled. Deploy the function before publishing a site that uses it. Never commit the generated bundle or private lesson sources.

The function verifies the account with Supabase Auth and reads its current profile using that account's JWT and database policies. Learners receive only their unlocked levels. Teachers, schools and the founder can receive all lessons. Reference lessons require at least one unlocked level for learners. The public catalog contains titles and exercise IDs, without lesson bodies or answers. Marking a course as visible to everyone affects its overview, while opening a lesson requires enrolment (except while open access is on, below). Account changes discard lessons held in browser memory.

### Open access (temporary)

Since 16 November 2026 every course, lesson, film and scene is open to everyone, signed in or not. The enrolment checks are still in the code, switched off in three places. To require sign-in and enrolment again, change each line and redeploy that service:

| Service | Line | Redeploy |
| --- | --- | --- |
| Lessons function | `const OPEN_ACCESS = true;` in `supabase/functions/lessons/index.ts` → `false` | Copy the bundle that is live (normally `.local/lesson-bundle/lessons.json`; compare its SHA-256 with the last receipt in `.local/release/`) beside `index.ts`, run `supabase functions deploy lessons --project-ref vnnhyhicppkexdibuqyu`, then delete the copy |
| Worker narration (`/film-audio`) | `export const OPEN_ACCESS = true;` in `worker/src/film-audio.js` → `false` | `cd worker && npx wrangler deploy` |
| Site | `openAccess: true,` in `config.js` → `false` | `npm run assets`, commit and push to `main` |

Switch the site back last, after the function and Worker, so no page loads lessons without a sign-in once the services refuse them. While open, the site also ignores the feature modes the owner sets in Settings (`KONTO.can`), so switched-off features show too. Progress of signed-out visitors stays in their browser only. A Worker `OPEN_ACCESS` variable (`"true"` or `"false"`) overrides the constant without a code change.

### Explanations in English, French or Swahili (A1–B1)

Learners can read the explanations and exercise instructions of the A1–B1 grammar chapters and the A1–B1 reference units (101–104, 106) in English, French or Kenyan Swahili. They choose with the picker at the top of a chapter, at sign-up or in Settings. The choice is stored in the browser (`gd_help`) and, when signed in, in the account's auth metadata (`help_lang`), so no database change is needed. German examples, exercises, answers and grading never change: `js/lesson-help.js` builds a translated view of the explanation texts only, and `exHTML` draws each exercise from the lesson's own object. Missing translations show German. The chapter films 5 and 17 start in the chosen language.

Translations are private lesson content and live in `.local/lesson-help/<lang>/k<n>.json` (a map from a German text of the lesson to its translation). The bundle builder attaches them to the lessons they belong to and the function returns them with `?chapter=n&help=<lang>` under the same access rules as the lesson.

```sh
node tools/lesson-help/extract.cjs        # German texts per chapter from the live bundle → .local/lesson-help/source/
node tools/lesson-help/check.cjs en       # markup, examples and keys of a language (also fr, sw)
VERIFY_HELP=en node tools/grammar-a1b1/verify.cjs   # every answer graded through the translated page
node tools/lesson-help/preview.cjs 8799   # local preview with lessons and translations from .local
```

The translation and review briefs are `.local/lesson-help/TRANSLATING.md` and `REVIEWING.md`. A lesson text changed after translation simply shows in German until it is translated again; the build counts such entries. Release: build the bundle from the live lesson folder with the translations, deploy the `lessons` function, then publish the site.

Public Git history may retain earlier copies of lessons. They cannot be recalled from existing clones or downloads. B2 remains empty until the owner supplies its content.

Public CI validates the catalog, engine and access rules without private content. A release also requires `npm run lessons:bundle` with the restored private sources. Back up private source changes separately before deploying a new lesson bundle.

Maintain independent exports of Supabase and Worker data. Test restoration into separate projects. The source bundle backs up authoring inputs, while account and service data need their own backup process.
