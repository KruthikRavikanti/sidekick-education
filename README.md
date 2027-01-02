# Sidekick

Sidekick is a local K–12 family prototype built with Next.js/TypeScript, FastAPI/Pydantic, and SQLite. Parents create profiles, unlock a PIN-protected dashboard, and review uploaded student work. Children upload a photo or PDF of a worksheet, quiz, test, or other Math/ELA work and review the verbatim extraction. When Sidekick reliably identifies the catalog skill a question is about, it offers a **game** for that skill. Every skill in the skill map ships with a game, new games can be written by a model against the Sidekick game kit, and no child sees a game until a person has approved it. The former standalone Practice section, diagnostic quizzes, and the earlier fixed-control activity system are retired. The [Sidekick design kit](https://preview--sidekick-colorway-studio.lovable.app/?__lovable_receipt=mat_6nx4bc71428r69zqdx974t1cnk), colors, components, and locally hosted fonts are retained.

The flow, end to end: **upload work → Sidekick reads it and finds the skill → a game for that skill → the parent sees how play went.** Children can also tap **Play my next game** on their home page without uploading work that day. Wrong answers in uploaded work mark a skill as needing support, and it is back on track only after the child shows it on two different days, in games done well without hints or in newer work (see [How a skill's status moves](#how-a-skills-status-moves)).

## Local setup

Requires Node.js 20.9+ and Python 3.11+.

```sh
npm ci
python3 -m venv backend/.venv
backend/.venv/bin/python -m pip install -r backend/requirements.txt
cp -n .env.example .env.local
cp -n backend/.env.example backend/.env
npm run db:migrate
npm run catalog:seed
npx playwright install chromium                    # the robot that checks each game needs it
npm run games:seed -- --subject math --grades 3    # load one grade of games to start; see Games below for the whole library
npm run dev:all
```

Open **http://localhost:3000** after the launcher prints that Sidekick is ready. Keep the terminal open; Ctrl+C stops both servers. The launcher checks ports 3000/8000 and dependencies without switching ports. `npm run dev` starts only Next.js. To start FastAPI separately:

```sh
backend/.venv/bin/uvicorn backend.main:app --host 127.0.0.1 --port 8000 --no-access-log
```

Retain existing credentials when pulling updates. Add new settings from `backend/.env.example` instead of overwriting `backend/.env`. FastAPI reads that file; Next.js uses `.env.local` only for its server-side `BACKEND_URL` proxy. Restart servers after changing configuration. Never put credentials in `NEXT_PUBLIC_*` variables.

Live extraction, skill mapping, supported language grading, error-pattern observations, games and lessons all go through one shared adapter, which talks to one of two model providers (`backend/provider.py` decides):

- **Claude.** Set **`ANTHROPIC_API_KEY`** in `backend/.env` and Claude answers every model call through its Messages API (`backend/claude.py`). The models default to `claude-sonnet-5-5`, with `claude-opus-5-5` as the second reader of a lesson; `CLAUDE_MODEL`, `CLAUDE_GAMES_MODEL`, `CLAUDE_LESSONS_MODEL` and `CLAUDE_LESSONS_REVIEW_MODEL` change them, and `CLAUDE_EFFORT` (reading, default `medium`) and `CLAUDE_WRITING_EFFORT` (games and lessons, default the model's own) set how hard Claude thinks. As the server starts it asks each Claude model one tiny question and logs `claude check ok ...` or why not. The key comes from the Claude Console and needs credits there.
- **An OpenAI-compatible endpoint.** Set **`VISION_API_KEY`** and **`VISION_MODEL`**. This is what answers when no Claude key is set.

Both can be configured at once. Claude is then used, and if Claude turns the key down (a wrong key, no credits) the server goes back to the `VISION_*` settings by itself and says so in the log (`model provider: ...`). `SIDEKICK_MODEL_PROVIDER=claude` or `openai` decides the provider outright. The voice of a lesson uses ElevenLabs when `ELEVENLABS_API_KEY` is set, and otherwise the `VISION_API_KEY` account, because Claude has no speech models; the listen-back always uses `VISION_API_KEY`. With Claude alone, lessons show their words with no sound.

The OpenAI-compatible provider must support image input and strict JSON Schema on `/chat/completions`. `VISION_BASE_URL` defaults to `https://api.openai.com/v1`; `VISION_TIMEOUT_SECONDS` defaults to 120 (1–180). Existing `.env` files keep their explicit value; use `VISION_TIMEOUT_SECONDS=120` for slower pages. The image UI allows four minutes, and the API rewrite allows fifteen minutes so a multi-page upload is not cut off by Next's default thirty seconds. Provider limits still apply. HTTPS is required except on loopback. No provider/model is silently selected.

For an offline extraction walkthrough:

```sh
APP_ENV=development PASSWORD_POLICY=dev COOKIE_SECURE=false npm run db:seed
npm run dev:demo
```

The optional seed creates `parent@example.com` / `password`, Alex (grade 3), and Maya (grade 1). The PIN starts unset; repeated seeding preserves existing credentials and profiles. Sign in, choose Parent, verify the account password to set a 4–6 digit PIN, and unlock the dashboard. Switch profile to choose a child and tap **Upload work**.

Demo mode accepts only the exact bundled test pages in `fixtures/pages/`, uploaded through the normal image chooser. These are internal development files, not public website assets, and there is no in-app shortcut for them. Extraction is labeled `source: "fixture"` and clearly identified as results written ahead of time. It creates no fabricated learning evidence. Automated tests inject explicit model stubs for student-work analysis. Demo mode alone does not fabricate the reliable grading and skill mapping needed to offer a game.

## Google sign-in setup

Google sign-in is optional; email/password login continues to work. New Google users get a family account without a Sidekick password, then create the same parent PIN used by other families. Signing in with Google never unlocks parent mode automatically. Existing email/password users must first log in, unlock parent mode, and choose **Family and settings → Connect Google**. Use the Google account with the same email as the Sidekick account. Matching email addresses alone never merge accounts or grant access to an existing family.

After pulling this change:

```sh
backend/.venv/bin/python -m pip install -r backend/requirements.txt
npm run db:migrate
```

Then complete these steps in [Google Cloud Console](https://console.cloud.google.com/auth/overview):

1. Select or create a project. Open **Google Auth Platform**, set the app name to **Sidekick**, and supply the support/developer contact emails under **Branding**.
2. Under **Audience**, choose **External** for personal Google accounts. While the app is in **Testing**, add the Google accounts you will use under **Test users**. An **Internal** audience only works for members of the selected Workspace organization.
3. Under **Clients**, create an OAuth client with application type **Web application**. Add this exact **Authorized redirect URI** for local development: `http://localhost:3000/api/auth/google/callback`. The callback runs through Next's `/api` proxy; do not use port 8000. This server redirect flow does not require an authorized JavaScript origin or a browser Google SDK.
4. Put the client ID and client secret in your existing, ignored `backend/.env` without replacing its other settings:

   ```dotenv
   GOOGLE_CLIENT_ID=your-client-id.apps.googleusercontent.com
   GOOGLE_CLIENT_SECRET=your-client-secret
   GOOGLE_REDIRECT_URI=http://localhost:3000/api/auth/google/callback
   ```

5. Restart both servers with `npm run dev:all` and open `http://localhost:3000/login`. **Continue with Google** appears only when all three settings form a valid configuration. After signing in, choose **Parent**, create a PIN, enter it, then add your children.

Use `localhost` consistently, including in the browser address bar. A different host, port, or trailing slash is a different redirect URI. If Google reports `redirect_uri_mismatch`, compare the Console URI with `GOOGLE_REDIRECT_URI` exactly. If it reports access denied while in Testing, check the Audience test-user list. Cancelled or expired sign-ins return to Sidekick with a retry message.

For a hosted app, register `https://YOUR_DOMAIN/api/auth/google/callback` in Google, set that same value as `GOOGLE_REDIRECT_URI`, and include `https://YOUR_DOMAIN` in `TRUSTED_ORIGINS` (plus `FRONTEND_ORIGIN` for the backend's CORS configuration). Use `APP_ENV=production`, `COOKIE_SECURE=true`, and the existing strict password policy. Publish the Google app's audience when ready for people beyond the test-user list and complete any Console-required branding/domain checks. Client secrets stay on the backend; never put them in `NEXT_PUBLIC_*` variables or commit them. No Drive, Gmail, Classroom, access-token storage, or offline access is requested.

Google-only accounts verify their Google account again to reset a forgotten parent PIN. That proof expires after five minutes, is consumed when saving the PIN, and is cleared when choosing a child. Existing password accounts continue to verify their Sidekick password for PIN setup/reset, even after connecting Google. Google identities are keyed by Google's stable subject ID, so a later Google email change does not attach a different family's data.

The automated Google tests use explicit local provider fixtures. A real Google round trip still needs the client credentials above and a Google test user; no live Google account is configured by this repository.

Migration `009` adds the Google identity and single-use OAuth flow tables, retains existing accounts and passwords, and adds the session's short-lived Google verification timestamp.

## Staging and production

`staging` is the integration branch for `https://staging.sidekickedu.com`; `main` is the production release branch for `https://www.sidekickedu.com`. GitHub has separate environments with matching branch restrictions, and production release packaging requires the repository owner's approval. CI checks the application, browser journeys, production build, and Linux containers; release bundles require passing CI for their exact commit. A branch or GitHub environment does not by itself create a hosted deployment.

The [deployment runbook](deploy/RUNBOOK.md) includes isolated Docker Compose stacks, HTTPS ingress, private persistent data, migrations, worker startup, configuration validation, backup/restore, smoke checks, and rollback steps. The existing live Vercel site and DNS stay in place until a persistent backend host and a tested release are selected. Staging and production need their own Google clients, provider keys, databases, uploads, and backups.

Hosted defaults require verified email ownership and disable new password signup until SMTP is configured; verified Google signup remains available. Email verification and password recovery use expiring, hashed, single-use tokens and TLS SMTP. Configure `APP_PUBLIC_URL` and the `SMTP_*` settings before enabling `PASSWORD_SIGNUP_ENABLED`; local/test defaults preserve the existing walkthrough. A verified email is also required for production game-review permissions.

Hosted processing runs in a separate `python -m backend.worker` process. Accepted uploads and game jobs use database-backed queues, lease fencing, bounded retries, and worker heartbeats. The image reader's immediate transcription response remains compatible; subsequent analysis is queued in worker mode. `/api/health` is liveness; `/api/ready` also checks migrations and worker freshness. Local/test processing stays inline unless explicitly changed.

Hosted per-family defaults are 20 new uploads/day, 300 worksheet model requests/day, five game-build requests/day, 250 MiB retained upload storage, and three pending uploads. Recognized duplicates do not consume another upload allowance; model attempts including failed attempts count conservatively. Game generation has its separate build allowance. These are processing limits rather than dollar budgets; configure provider spending alerts/caps separately. Every limit is configurable through the deployment templates.

Before inviting real families, the owner still needs to approve child-data consent/notices, retention/deletion/export policy, model-provider terms, off-site backup storage/encryption, staffing for game review, and hosting capacity/budget. This repository does not claim that Google login or a parent PIN fulfills parental-consent requirements.

## Migrations and catalog seeding

Run these after pulling migrations or catalog/compiler changes:

```sh
npm run db:migrate
npm run catalog:seed
# Optional: save the import report, or import a reviewed catalog revision.
npm run catalog:seed -- --report /tmp/sidekick-catalog-report.json
npm run catalog:seed -- --path /path/to/reviewed-catalog.json
```

Migrations `001`–`004` add accounts, the catalog, learning records, and private student work storage. Migration `005` retires the former check/practice workflow and preserves its historical attempts/evidence. Migrations `006` and `007` created the tables of the earlier activity system (versions, sessions, attempts, private voice recordings, parent reviews). That system is retired: nothing reads or writes those tables, their rows are kept as history, and deleting a child still removes that child's rows and recordings. Migration `008` adds the game tables. None of these restore retired endpoints. Already-applied migrations are skipped. `DATABASE_URL` defaults to `sqlite:///backend/data/sidekick.db`; relative SQLite paths resolve from the repository root. Back up the database and private uploads together before moving this local prototype.

`data/sidekick_skill_map_v2.json` is the supplied, unchanged draft. Its SHA-256 is `7c7b3a98cdf51bb48b53bcef4c4d5e2c0015fc0845e40f6345a4962eeab1be23`. It contains **779 skills, 1,533 subskills, and 3,066 populated seed pairs**: 867 Math, 666 Reading/ELA, and 795 K–5 subskills. K–8 grades have explicit ordering; high-school math courses and ELA bands retain their separate string labels, each placed at the grade where it usually starts (Algebra 1 and 9-10 at 9, Geometry at 10, Algebra 2 and 11-12 at 11, Precalculus at 12). Profiles cover kindergarten through grade 12. Through grade 8 a child's grade is its own catalog label; in high school it stands for the usual course and reading band (grade 9: Algebra 1 and 9-10; 10: Geometry and 9-10; 11: Algebra 2 and 11-12; 12: Precalculus and 11-12), which is what the parent dashboard lists and what "Play my next game" falls back to. A child's homework can still point at any course. Migration `014_grades_k12.sql` widened the profile rule by rebuilding `kid_profiles` with foreign keys off, since dropping a table other tables point at would otherwise delete everything that points at it; a migration whose first line is `-- sidekick: foreign keys off` runs that way, refuses to run if SQLite keeps them on, and rolls back if any row would be left pointing at nothing.

The importer validates before a transaction, upserts stable IDs, preserves every raw source field, and derives subskill order from the numeric suffix. Seed slots have stable logical IDs (`subskill:p1` / `subskill:p2`) and immutable content versions. Reseeding replaces current relationships and retires removed records; attempts and assignment references keep their exact historical item versions. Repeating an unchanged import does not duplicate items.

The checked-in [import report](data/catalog_import_report.json) records all counts and 37 graph warnings: 28 Low-confidence roots, five upward prerequisite directions, and four cycle edges across root/skill graphs. This includes the High-confidence `A-SSE.B.3-1` ↔ `A-REI.B.4-3` cycle and Algebra 1 → Algebra 2 links. Raw links remain stored and unsafe links are marked unusable. The current student work flow does not initiate prerequisite traversal or checks.

The retained catalog compiler records **101 ready, verified item specifications**, **1,941 adult-required specifications**, and **1,024 missing-context specifications**. All 3,066 seed pairs and their immutable versions remain curriculum data. Games use the catalog skill and its misconception; nothing turns this question bank into standalone quizzes. Missing passages, choices, plots, and dependencies are not invented.

## Student work observations

Upload a JPG, PNG, WebP, HEIC/HEIF photo, or bounded PDF from the active child's **Upload work** action. The photo chooser uses the image wildcard so Mac Photos can offer images without the former narrow format filter. HEIC/HEIF photos receive a temporary PNG preview before **Read my work**; the original file is submitted and stored privately when reading starts. Parents may also upload from the dashboard with a selected child. Preview, tap **Read my work**, and review problems in page order. Extraction preserves written mistakes, step order, fractions, shared context, and field-level uncertainty. Blank and unreadable responses remain distinct. Grading and mapping are separate stages; unsupported, blank, ambiguous, or unreadable work stays ungraded and cannot create incorrect skill evidence.

Once the page is read, each written answer says **Correct**, **Not correct**, or **Not checked** on the right (**Checking…** while the check runs, which takes a moment after reading). The child's view gets only these verdicts, in page order (`answers` on the upload); an answer the reader was unsure of says **Hard to read** and is never marked wrong. Marks a teacher made on the paper play no part. A numbered line that is only a heading for its lettered parts (14 above 14a to 14d) is not counted as a problem; its words go to the start of each part (`drop_headings` in `backend/provider.py`).

The math check is deterministic: it solves the printed arithmetic itself and compares exact values. It reads the arithmetic at the end of a question when directions come first ("Evaluate. Show your thinking." above "3/10 + 4/5 ="), mixed numbers such as 4 2/9, and lists to put in order ("13/12, 7/10, 5/8" under "Least … Greatest", or a bare list under page directions that say least to greatest). "As a fraction or mixed number" accepts either form, "simplify" and "simplest form" accept a whole number, and an ordered list must use exactly the numbers given. A single number to rewrite ("3/4 = ___") is checked only when the directions name the form (a decimal, a fraction or improper fraction, a mixed number, simplest form): otherwise copying the number would look right, and an equivalent fraction has many right answers. Rounding or estimating directions, explanations, word problems, and lists with mixed numbers or repeated values stay **Not checked**. An upload keeps the grades from its first reading, so a page read before a grader change needs a new photo to be checked again.

After updating an older checkout, install the updated backend dependencies with `backend/.venv/bin/python -m pip install -r backend/requirements.txt` and restart the app. If a native file chooser is already open, cancel it, refresh Sidekick, and reopen **Choose an image** so it uses the updated format filter.

A problem that is only two whole numbers and a sign (45 ÷ 5) gets its skill from code when the match finds none, or one for another sign (`backend/gap/facts.py`).

Before problems are mapped, one model call per upload reads the worksheet's title, directions and question text (no answers, names removed) and picks up to six subskills, most central first, from a menu of every K–8 skill in that subject with its subskills, plus the high school courses or bands that start within two grades of the child (Algebra 1 from grade 7, every course from grade 10). Each problem's candidates are those subskills first, marked as chosen from the whole page, then keyword matches from the same subject and grades up to two above the child's grade (a high school course counts from the grade it starts in), with at most ten candidates. The matcher is told to prefer a page subskill that fits the question, and that a fraction bar in an equation of two fractions with one unknown is not a division sign. That hint names no skill on purpose: with the example 2/3 = ?/12, which is a catalog sample question, the matcher sent a page of decimal proportions to grade 4 equivalent fractions. This is what lets a page of decimal proportions such as 7.5/1.9 = x/5.5 reach the ratio skills: keyword matching alone saw only slashes and numbers and offered division facts and fraction skills. The page step picks subskills rather than whole skills because a whole skill can be right while none of its subskills is: proportions sit under 7.RP.A.2, whose subskills are about tables, graphs and y = kx, so the matcher fell back to the division facts it was also offered. The page's skills are saved with the upload (`topic_json`), so a resumed upload does not ask again; a model failure in this step falls back to keyword candidates. A first grader's window never reaches high school; a 7th grader's includes Algebra 1. Mapping below 0.6 abstains. A confidently mapped incorrect answer can separately receive a visible-work error-pattern observation. Teacher marks are observations; conflicts with grading are flagged for review. Scores are initial routing estimates, not calibrated assessment probabilities.

Persistent uploads checkpoint extraction, grading, mapping, signatures, and evidence. Request keys, child-scoped file hashes, and problem fingerprints suppress recognized retries and duplicates. A stopped process can resume through **Try again** after its processing lease expires; a parent is offered it only when reading the same file again could help. Every reason an upload can stop for has its own sentence for the family in `backend/gap/upload_status.py`, and trouble on Sidekick's side never asks the parent to fix anything while the worker is still going to try again by itself; this prototype uses in-process background tasks rather than a durable job worker. Authorization is rechecked after provider work and before returning profile-scoped results.

## Parent portal

The parent portal is built around a **skill map**: one dot for every skill in the child's grade (in high school, their grade's usual course and reading band), grouped into a few plainly named areas (Fractions, Place value, Functions, Reading stories, and so on; see [`backend/gap/areas.py`](backend/gap/areas.py)). High school math domains are folded into the same kind of plain names, three to seven per course. A dot fills in only when the child's own uploaded work shows that skill. The top bar is the one every child screen has (logo on the left, **Switch profile** on the right, plus a **Parent mode** label), so the frame does not move when a parent comes in. The bar's second row switches between children and between these pages. On a phone that is two short rows (the children with a gear for Family and settings, then the pages), so the page's title and first item show without scrolling. Before the first child is added there is only Family and settings, and no menu. Where the parent is lives in the address (`?view=`, `?child=`, `?test=`, `?skill=`: ids only, never a name), so Back moves inside parent mode; leaving it locks it. The pages:

| Page | What it shows |
| --- | --- |
| **Skill map** | One wall for math and one for reading and writing, each with a row of pieces for every area, a count of the skills on it that need support, need checking again, are new to the child, are on track, or have too little to say yet, and a search in everyday words ("times tables", "borrowing"), by any word in a skill's name, area or meaning, or by Common Core code (the words are in `lib/skill-search.ts`; with no match it offers areas to open). Inside an area the skills that need support come first, most wrong answers on top. Picking an area lists its skills under the wall, and picking one piece goes to that skill: what was noticed in the work, something to try at home, the game played for that skill, and the uploaded evidence. |
| **Work** | Questions read, correct answers, and questions not graded yet, followed by the five newest uploads (older ones behind **Show older uploads**). **View work** opens an upload right under its row, with a one-line count of correct, not correct, and not checked answers, and **Hide work** folds it away. The list keeps itself up to date while anything in it is being read. |
| **Lessons** | Lessons made for the child, where each came from, how it was watched, and how many new ones the family has left today. |
| **Tests** | Send the child a check-up on the whole grade or 10 practice puzzles on any unit, see how far each one is, take them back (it asks first once the child has started), and read every finished practice test. See [Practice puzzles](#practice-puzzles). |
| **Games** | Games finished and how the last round went. Reviewers also get a **Review games** link here and in the side panel. |
| **Family and settings** | Child profiles, the parent PIN, the password, and log out. |

The map draws a dot in one of six ways: needs support, check again, new to them, on track, seen but too soon to say, and not seen yet. The first four come from the statuses below; the last two are both `unassessed`, told apart by whether any uploaded question or practice puzzle pointed at the skill.

### How a skill's status moves

| Status | Meaning |
| --- | --- |
| `unassessed` | There is not enough reliable student work evidence to summarize the skill. One right answer alone is not enough. |
| `on_track` | Two or more right answers since the latest miss, or games on it done well without hints. A skill that needed support gets here only after it is shown on two different days. |
| `check_again` | One lone miss. It could be a slip, so it is not marked as a gap. More right answers, or one game done well, clear it. |
| `new_to_them` | The child said "I haven't learned this yet" to a third or more of a set's puzzles on the skill. Never a wrong answer. |
| `needs_support` | A pattern: two wrong answers together, or a wrong answer in two pages or sets running. This is a student work observation, not a confirmed diagnostic result. |

The rules live in [`backend/gap/reducer.py`](backend/gap/reducer.py) and walk one timeline, oldest first:

- **Uploaded work, one upload at a time.** Two misses in an upload (`misses_for_support`), or one miss in two uploads running, mark the skill `needs_support`. A single miss is `check_again`. Fewer than one miss in five on the skill (`support_share`) is a slip on a long page, and the page counts as right work. With no gap open, two right answers since the latest miss (`correct_for_on_track`) are enough for `on_track`.
- **Closing a gap takes repeated mastery.** After the work that marked it, the skill has to be shown on **two different days** (`success_days_to_close_gap`). A day counts when it has a game done well without hints or two right answers with no miss between them. One game done well, or one clean page, is never enough, however good: a game today and a clean page tomorrow close it, two games today do not. Correct answers on the same page as the incorrect ones never count. A lone slip along the way neither counts nor starts it over. The skill card shows the progress ("shown right on 1 of the 2 different days").
- **"I haven't learned this yet" is never wrong, and never proof.** When a child taps it on a third or more of a set's puzzles on a skill (`new_share`), that set never shows the skill `on_track` and never counts toward closing a gap: the skill reads `new_to_them`, or its gap stays open. On a skill already `on_track`, one lone tap changes nothing, but a second one does, unless two right answers came in between.
- **Games done well without hints.** A finished game counts when its last, unaided round was solved on the first try with no hint in any unaided round (hints in the guided rounds are the game coaching and do not count against it). With no gap open, games done well on two different days show the skill `on_track`. Play marks `needs_support` in one case only (the earlier skill first, below), and adds no evidence rows of its own.
- **A new pattern reopens a gap** and starts the count again, and play or work from before it stops counting.
- **Practice puzzles count like uploads.** A finished set of 10 is one group, on the day it was finished. The bank has two to four sets for each topic, so a puzzle met again on a later day counts again.
- The same homework question counts once a day, so a second photo of a page changes nothing. On a later day it counts again, because the same sheet of facts is handed out week after week. Only when every answer is the same as before, wrong ones too, it is taken for the same sheet of paper and does not count. When a page is deleted, a second photo of it takes its place.

These numbers were picked with simulated children answering the real question bank. A child who knows everything and slips on 1 question in 20 gets a false `needs_support` on 0.2 skills after five sets, down from 2.2 when one miss was enough, and a real gap is still marked after one topic set 9 times in 10 (the rest show `check_again`).

The parent's skill card says why a skill is on track when that is not plain from the uploaded evidence (a gap that newer work closed, or play). Game results come from the child's browser. Requiring the unaided round, two different days, and letting newer uploaded work win is what keeps one lucky or tampered result from deciding a status.

`backend/gap/config.json` contains the application timezone, the mapping confidence threshold, and the numbers named above.

### The earlier skill first

A skill often won't stick because an earlier one never did, and homework rarely shows that, since it is about this year's work. So when a skill needs support, the skill it builds on is checked with a game first ([`backend/gap/foundation.py`](backend/gap/foundation.py)):

- **Done well** (last unaided round right on the first try, no hint): the earlier skill is fine, and the child goes straight to the skill itself.
- **Finished but not done well:** the earlier skill needs support too. What it builds on is checked the same way, and then the child works back up, each skill on track before the next one comes back.
- **Left half played:** it is offered again.

Only links the skill map is sure of are followed (high and medium confidence), at most two of them (`levels_back`), and only to a skill there is a game for. The page's own card, Keep practicing, **Play my next game** and the results of practice puzzles all offer the earlier skill's game first. On the page's card that holds for one game a day, so a child still gets to the game about today's homework, which is being written while they play. A child may start a game on an earlier skill only when their own work led to it. They are only ever shown the next game: never a status, and never that anything was checked.

The parent's skill card says "Working on “Equal fractions” first, since “Add fractions” builds on it." A skill marked this way says so on its own card, since the parent never sent in work on it. What was marked is in `root_checks`; a mark closes like any other gap, on two different days.

A repeated upload of the same sheet does not create a second observation. Ungraded or unmapped outcomes remain available for review without affecting skill states. The dashboard includes the source student work and any observed error pattern, parent explanation, and home tip. It does not initiate diagnostic quizzes, practice sessions, or scheduled rechecks; the one thing that looks further back is a game on an earlier skill (below). Student work alone does not award mastery.

The top of the parent Work page shows **Questions read**, **Correct answers**, and **Not graded yet** from stored student work problems. Questions are deduplicated by child-scoped problem fingerprint. Each distinct question uses its first usable correct/incorrect grade in chronological order; if it has no usable grade, it stays ungraded. Mapping eligibility determines skill observations separately, so an unmapped but confidently graded problem can still count as a correct answer. Session counts, time spent, and retired practice totals are not presented as progress. Games have their own parent history. Server timestamps and the configured application timezone, **`America/New_York`**, are retained.

The earlier check, practice and adult-review workflow is gone, along with its routes. Old pending work was retired by migration; historical records are retained privately and nothing reads them. Today's practice puzzles are a new feature with their own tables, below.

## Practice puzzles

A child with no homework to upload taps **Let's practice from our question bank** on their home, picks a grade and a topic, and gets 10 hands-on puzzles to drag, sort, match and build. It covers kindergarten to grade 7 math: 214 topics, 66 units and 10,188 questions. **Find my spot** asks 10 mixed puzzles and names the topic to learn next. A miss is followed by a second puzzle on the same topic, and only two misses (or "I haven't learned this yet") step back to an easier one. **Show what you know** goes over a whole grade (below). A parent can send 10 puzzles on any unit, or the check-up on the whole grade, from the **Tests** page. Kid screens say puzzles, never test or quiz, and never show right or wrong before the end.

**It feeds what is already there.** A finished set counts for the child's skills like one upload (`backend/gap/reducer.py`). Each set has one **focus skill**, the one missed most: its game is offered on the results page and in Keep practicing, a guided lesson is made from a puzzle the child got wrong on it, and from the next day the home card says "Try {topic} again" until the skill no longer needs support (or, after those, needs checking again).

**Show what you know** (the "Grade 4 check-up" on the parent's pages) is the one over a whole grade: 4 parts of 10 puzzles, and a child can stop after any part. It is on the Practice piece of the child's home, at the top of every grade's page, on the parent's Tests page and on a Skill map with nothing on it yet. Each part is an ordinary set (kind `grade`, with `checkup_id` and `part`), so its answers reach the skill map, the games and the lessons as soon as the part is finished. `backend/practice/checkup.py` plans each part from the ones before it, with no model: a topic missed once is asked again with a different puzzle; a topic missed twice sends the next part back to the topic it builds on, also in the grade before; then come topics not asked yet, spread over the whole year; then second puzzles on topics that went right, which is what it takes to call a skill on track. One check-up leads to 3 lessons at most, inside practice's own two a day, and where topics build on each other the earlier one comes first. There is one check-up for a grade at a time, whoever started it. Home brings up one left between parts for 7 days, a new one starts after 45 days without a part, and home offers it again 60 days after the last one. Between parts the child reads only that the part is done. At the end they see every unit with what they know and what to learn, and never that a topic is from an earlier grade; the parent's page does say so.

**The question bank** is plain JSON in `backend/practice/data/`: one file for each topic and unit, read when it is needed, with nothing to import. `topics.json` has the grades, units and topics in teaching order, `find-my-spot.json` the topics to ask from each starting point, and `lesson-starters.json` three plain problems for each of 492 skills, each with its answer and the arithmetic that proves it, for a lesson to work out from the start. Question ids never change, and a finished set keeps its own copy of every question, so a wrong question can be fixed at any time or taken out of new sets with `"off": true`. The pictures are in `public/practice/pictures/`. Each question names the one skill it asks for, which can belong to a neighboring topic. `backend/tests/test_practice.py` checks every question in the bank, and the files beside it check one thing each: `test_practice_boards.py` that every right way to answer is taken, `test_practice_skills.py` the skill each question is tied to, `test_practice_words.py` the words a child reads, `test_practice_read_aloud.py` what a K to 2 child hears, and `test_practice_starters.py` that every starter can really become a lesson.

**Answers are checked on the server** with exact fractions and no model (`backend/practice/check.py`, `answers.py`). The browser gets one question at a time, without its right answer. A puzzle that can be done in more than one way takes every right way. The first answer to a puzzle wins, so a double tap or a second device changes nothing.

**The elements** are in `components/practice/boards/`: 38 ways to answer, each with a `start` (how the board opens), an `answer` (what it saves, or null until it is ready) and a `Board`. `components/practice/drag.tsx` is the one way to move things: drag, tap and tap, or Tab and Enter. To add an element, add its three parts there, its answer shape in `answers.py`, and how it reads in words in `check.py`. In kindergarten to grade 2 the question is read aloud, and tapping a card or a group says its words (`sayCards` in the question, one line for each card with words, in order).

**Lessons from practice** use the same builder as uploads (`practice_test_id` on `lessons` and `lesson_jobs`). Practice gets at most two a day for a family (`LESSONS_PER_DAY` in `backend/practice/followup.py`), inside the family's own daily limit; past that the results page says the lesson will be ready tomorrow, and it is made then. The lesson's answer key has to agree with the question bank, or the lesson is held back and `lesson answer_mismatch question=...` is logged so a person can look at that question. The 48 skills with nothing to work out (naming shapes or reading a clock, say) have no starters, so they get a game but no lesson.

| Route under `/api/practice` | Purpose |
| --- | --- |
| `GET /kid/home`, `GET /kid/topics?grade=` | The practice card and any sets a parent sent, and a grade's units, topics and latest scores |
| `POST /kid/tests` | Start 10 puzzles on a topic, Find my spot, or the next part of Show what you know (`kind: grade`). `replace` drops a half finished set the child chose to leave |
| `GET /kid/tests/{id}`, `POST /kid/tests/{id}/answers` | The next puzzle, and saving one answer |
| `GET /kid/tests/{id}/results`, `GET /kid/tests/{id}/answers` | After the tenth puzzle: how it went, the lesson and the game, and every answer |
| `GET`, `POST /parent/{kidId}/tests`, `POST .../{id}/take-back`, `GET .../{id}` | The Tests page: units and finished tests, send a unit (`unitId`) or a check-up (`grade`), take back, and one finished test. A check-up that is taken back keeps its finished parts |

## From uploaded work to a game

**Play my next game** first uses the highest-ranked **Keep practicing** choice from the child's earlier work. If there is none, it walks the child's grade in skill-map file order, Math first and Reading/ELA second, skipping skills already on track and games that are not playable under the current approval and premade settings. An unfinished run of the selected game resumes; otherwise a new run starts. If nothing qualifies, the home page suggests snapping a page. This does not change the upload-based start endpoint or send any child data to a model or game frame.

After **Read my work**, the results page asks the server what this child can play for this page. The answer comes from `backend/gap/targets.py`, which only reads:

- A question counts when it was read clearly and confidently matched to an active Math or Reading/ELA catalog skill (confidence at or above `mapping_confidence` in `backend/gap/config.json`).
- Unreadable questions, low-confidence matches, and problems where a teacher's mark conflicts with the grading never count.
- A reliable skill match is enough even when automatic grading abstained. Offering a game does not turn that observation into evidence.
- Work reliably marked incorrect comes first, then correct work, then other reliable matches, in page order. A skill that already has a playable game is preferred, so one unsupported question cannot hide another that can be played.

The child sees a card with the game for that skill and taps **Play**. If the skill's game has not been approved yet, the card says a game is on the way. If nothing on the page was reliably matched, there is no card and the reading is shown as usual. The child does not answer setup questions or select a grade.

### Keep practicing

A child does not need a new upload to play again.

- **On the home screen**, a **Keep practicing** row offers up to three games (`GET /api/games/kid/practice`). They come from the skills the child's earlier uploads reliably pointed at, by the same rules as above. Skills that need support come first, then ones to check again, the least practiced first, then the most recent work. A skill that is on track drops off the row, once a game left half played on it is finished. Only games a child may be offered appear, so the approval rule still holds.
- **After a game**, "All done" leads to a next step: **Play one more**, **Next game** (the first game on the row for a different skill, when there is one), or **Done for today**.
- A game starts from a skill with `POST /api/games/kid/start` and `subskillId` in place of `uploadId`. The skill has to come from that child's own work, or from a game they have finished. A game left half played is picked up again instead of starting a second one.
- When a skill has more than one game, the child gets one they have not finished yet, the testers' favorites first, and then the one they finished longest ago. A game written for that very upload always comes first.
- A game played a second time deals other puzzles: the next version of the last round, and spare puzzles of the same kind in as many earlier rounds as it has spares for (see "Fresh puzzles" in `backend/games/kit/KIT.md`).
- When there is no game now or on its way, the card offers 10 practice puzzles on the same skill, or the skill's stored game where the question bank has none. A child is never told that a build failed; the log line `game build ... result=` counts them.
- The child is shown the game and never a status. "Needs support" is a parent's word.

These plays count toward the skill's status like any other (see [How a skill's status moves](#how-a-skills-status-moves)).

Parents open **Games** for a selected child to see what was played, the skill, how the last round went, hints used, and the known slips the child tried. Reviewers also get the link to the review page there.

To try reading locally, select a grade-3 child and upload the included [fraction test page](fixtures/pages/game-math-work.png) or [plural test page](fixtures/pages/game-ela-work.png) through **Choose an image**. These test pages work with a configured reader or in explicit demo mode (`npm run dev:demo`). For the full work-to-game flow, use a configured provider for reliable analysis, and load and approve the games for those skills first (`npm run games:seed -- --only froggys-bridge` and `--only twin-ray-zoo`, then approve them at `/parent/games`).

## Look and feel

The app looks like the website (sidekickedu.com). The look lives in `app/website.css`, imported last in `app/layout.tsx`: its colors, corners and type are set by the names at the top, and the stylesheets before it hold each screen's layout, sizes and states (`app/color-blocks.css` has most of them).

- **Walls.** Before anyone is picked (log in, sign up, profiles, the parent PIN) and while work is read, the page is a wall of puzzle pieces at dusk. A child's home is the same wall at dawn. Everything else is white with fog panels. The pictures are in `public/look/`.
- **Pieces.** `components/puzzle-piece.tsx` draws puzzle pieces and `lib/piece.ts` works out their outlines. `PieceShape` draws one behind any box at that box's own size, so a tab is never stretched. Upload work and Practice on the child's home, the profiles, Learn and Play while they are made, the grades, and the cards of a "match pairs" puzzle all fit together this way. `PieceStrip` is the row of ten while a child does puzzles.
- **Type.** Funnel Display for headings, numbers and cards, Funnel Sans for words, and Patrick Hand only for what a child wrote: their steps and answers on the results page, marked with a pen tick or a ring. The fonts are in `public/fonts/`.
- **Color.** Dark green ink, forest buttons, orange, and lime. On dark green the main button is lime. Gold means "check again", and is a third color on puzzle boards.

Lessons and games play in frames of their own and bring their own look, so nothing here changes them.

## Games

Games are the one way Sidekick turns a skill into something to do. A game is a small program written for one skill, either shipped in this repo or written by a model, so the ceiling is imagination and every skill in the catalog is reachable. Because a model can write code here, four layers stand between that code and a child, and none of them depends on trusting the model.

**The brief.** A Sidekick game is play, not a quiz: a little world with a mission, solved by moving or changing things, where the world reacts and the skill is the rule that makes it work. Guided rounds let the child explore; the last round is a fresh version with the help taken away. If it could be printed on paper, it failed. The full brief is in `backend/games/prompts.py`.

**Which skill gets the game, and building toward the page.** After an upload, the game follows what the child clearly needs, decided the same way as the lesson (`need_for_upload` in `backend/lessons/service.py`): the skill of a mistake code has confirmed, or a skill missed at least twice on a page whose own topics were all answered right. Otherwise it is for the skill the page is mostly about: a skill the page step chose for the whole page first, then a skill with a wrong answer, then the skill the most problems practice, so a few problems matched to a stray skill cannot pull the game away from the page. Whether a game already exists only matters when nothing can write one (autogenerate off, no model, or the family's builds for today used up); then the most central skill that has a game is offered. With `SIDEKICK_GAMES_NEW_EVERY_UPLOAD` on (homework games), every upload gets a game written from its own questions even when its skill already has one, and the card says the game is made from the child's homework; if the build for that upload is turned down or today's builds are used up, the skill's usual game is offered instead of nothing. A game shipped with the app never counts as written for an upload. When a game is built, the build job carries the page's directions and the questions that practice that skill (question text only: no answers or student work, and the child's first name and any email address removed). The writer is asked for climbing rounds: a warm-up on the building block, one new requirement per round (decimals, the unknown in another place, the rounding the directions ask for), and a last round of the same kind and difficulty as the homework with fresh numbers. The reviewer blocks a game whose last round is a different kind of problem from the homework. With homework games off, a ready-made game is used as it is when one exists for the main skill. On a server without a separate worker, a game whose building was cut off (a restart, say) is closed when the server starts, or once its time is used up, so the card moves on to another game or puzzles at once, and the page may ask for a new game ten minutes later.

**1. The kit.** A game is one JavaScript file written against the Sidekick kit (`backend/games/kit/`, reference in `KIT.md`). The kit owns the brand, the stage, dragging and tapping, keyboard use, the round flow, hints, scoring and the report back to the app. The game supplies the world and the rules, and declares its own winning steps and the known mistakes for each round.

A child who is stuck is shown how. Games with a painted world do one like it together after two misses. In every other game a **Show me how** button comes after five tries: a hand plays the problem step by step with the hints as captions, then it is the child's turn. On the last round it plays the round before, so the round that counts is never given away. `node scripts/game-show-how.mjs` checks this in many games at once.

**2. The locked frame.** Game code runs only in an `<iframe sandbox="allow-scripts">` whose document is served with `Content-Security-Policy: default-src 'none'; script-src 'nonce-…'; connect-src 'none'; … sandbox allow-scripts`. That gives it an empty origin: no cookies, no storage, no network, no access to the Sidekick page. The document is self-contained (kit, fonts and game inline) and holds nothing about the child. The page accepts messages only from that frame's window, and only with a per-run token the kit keeps where game code cannot read it. `backend/games/checks.py` also rejects source that reaches for the network, storage, navigation, dynamic code, links or text inputs; that is hygiene, and the frame is the real boundary.

**3. The robot player.** `scripts/game-robot.mjs` plays every game in headless Chromium under the same policy and proves that it starts, that no round is already solved, that the declared solution wins every round, that every declared known mistake is recognised, rejected and tagged, that random play cannot win the last round more than a third of the time, that fresh numbers (other seeds) still work, that nothing is cut off, overlapping or too small on a phone and a tablet, and that there was no network request, navigation or script error. A failed run goes back to the model with the report, at most three times. Then a second model call reviews what a robot cannot judge. It stops a game only for a **blocker**: something a child would read or be taught that is false, a rule that is wrong, the wrong skill, or unkind words. A blocked game goes back to be fixed, at most twice, and the reviewer is handed its earlier blockers so it checks the fix instead of starting over. Everything else it notices (a round that plays like a quiz, a last round that reuses earlier numbers) is a **note**: it never stops a game, and it is shown beside the game to the person who reviews it.

**4. A person.** The pipeline's best outcome is `verified`. A game becomes `approved` only when a reviewer plays it at `/parent/games` (parent PIN required) and approves it. Reviewers are the accounts in `SIDEKICK_GAME_REVIEWERS`; in development and test an empty list lets any parent review. Retired games stay retired.

Games are never generated while a child waits. A build is a background job (one per skill; a homework game that is turned down gets one more try from a new idea, and after that the skill waits a day) or a CLI run. A child whose homework points at a skill with an approved game sees the game card. Until a game for that skill is approved, the child sees that one is on the way and nothing else to play. The card looks again every few seconds while the page is open, so it changes to the game by itself once the game is ready. When no game can be made, the card offers 10 practice puzzles on the same skill.

Game results are recorded for the parent's Games tab. They are not stored as evidence, but a game done well without hints counts toward the skill's status as described under [How a skill's status moves](#how-a-skills-status-moves).

```bash
npm run db:migrate                      # adds the game tables (migration 008)
npm run games:seed -- --workers 4       # loads every shipped game; each must pass the robot here first; they wait for review
npm run games:seed -- --subject math --grades K,1,2      # or one slice at a time: --subject, --grades, --only <folder>, --limit N
npm run games:verify                    # plays every shipped game with the robot; --subject, --grades, --only <folder> narrow it
npm run games:coverage                  # rewrites data/games/COVERAGE.md: which of the 1,533 skills have a game
npm run games:robot -- data/games/examples/froggys-bridge --shots /tmp/frog
npm run games:generate -- --subskill 4.NF.A.1-1        # needs VISION_* (or GAMES_MODEL); blocks until verified or failed
npm run games:generate -- --missing --grades K,1,2,3,4,5 --subject math --limit 50 --workers 3
npm run games:list
```

`--missing` skips any skill that already has a game, shipped or generated, so the same command can be run again and again until the catalog is covered. Each build is one to four model calls plus a robot run, so cost and time scale with `--limit`.

Settings, all in `backend/.env.example`: `SIDEKICK_GAMES_ENABLED` (default `true`; set it to `false` to hide games everywhere), `SIDEKICK_GAMES_REQUIRE_APPROVAL` (default `true`; keep it on for real families), `SIDEKICK_GAMES_AUTOGENERATE` (default `false`; queue a build when homework shows a skill with no game), `SIDEKICK_GAMES_PREMADE` (default `true`; set it to `false` to ignore the shipped games everywhere, as if they were never loaded, so every game comes from the model; they stay stored, so `true` brings them straight back), `SIDEKICK_GAMES_NEW_EVERY_UPLOAD` (default `false`; homework games: every upload gets a game written from its own questions even when one exists for its skill, the writer is told what already exists so it makes something different, the same page sent in again counts as a new upload, and when no game can be written for an upload the skill's usual game is offered; each upload uses one of the family's `SIDEKICK_GAME_BUILDS_PER_DAY`; needs `SIDEKICK_GAMES_AUTOGENERATE` and a model), `SIDEKICK_GAME_REVIEWERS`, `SIDEKICK_GAMES_PLAYGROUND` (default `false`; temporary: gives reviewers a page at `/parent/playground` for trying any stored game), `GAMES_MODEL`, `GAMES_TIMEOUT_SECONDS`. The robot needs Node and Playwright's Chromium (`npx playwright install chromium`).

**Loading the library.** `games:seed` skips games that are already stored, so it can be stopped and run again. The robot takes a few seconds per game, so the whole library is roughly an hour with `--workers 4`; loading one grade at a time (`--subject math --grades 3`) takes a few minutes and is the natural way to feed the review queue. `python -m backend.games verify` is the same robot without the database, for checking the shipped files after a kit change.

**What children are given.** `data/games/shells/` holds 716 finished games in 216 painted worlds, at least one for every K to 8 math skill and for 22 reading skills. `games:seed` loads all of them, and from the first library below only the 903 games for skills no world covers yet, so every skill has a game. On a database that already holds the first library, the new games take over as soon as they are loaded, because the newest game of a skill is the one offered. Nothing is deleted. `--only <folder>` can still load any single game. `backend/games/kit/shells/WORLDS.md` lists the worlds.

**The first library.** `examples/` and `library/` hold 1,533 games, one for every skill in the skill map, kindergarten through high school:

- `examples/` (5): unit fractions, rectangle area, unit price, irregular plurals, facts within 10. These are the few-shot examples the model is shown.
- `library/` (1,528): 863 math games and 665 reading, writing and language games.

`data/games/COVERAGE.md` lists the games children are given and counts them by subject, grade, author and how they are built.

Most are built with **play patterns**: `Sidekick.play` (in `backend/games/kit/play.js`, documented in `KIT.md`) turns a short description into a full game using one of ten tested mechanics (`sort`, `row`, `fill`, `pick`, `build`, `dial`, `line`, `paint`, `plot`, `type`), with views for graphs, shapes, number lines, tables, matrices and more. A pattern supplies the stage, the live reaction, the win rule, the worked solution and the known slips; the game supplies the world, the words, the numbers and the misconception. 77 games are built by hand on the kit, and each `meta.json` records which pattern a game uses.

Read the counts before trusting the breadth. About 1,290 of the games use only the simpler mechanics (matching tiles to blanks, sorting cards, tapping, ordering, a keypad). They react and coach on the known slip, but by the brief's own test ("if it could be printed on paper, it has failed") many of them are closer to interactive practice than to a little world with a mission. About 170 use the richer mechanics (dials driving a graph or a model, number lines, grids, building), and the 77 hand-built games set the bar. Reviewers should expect to retire or rebuild a share of the simpler ones, especially in reading and in high school.

All 1,533 were written by Claude standing in for the model, to the same brief, kit and robot the pipeline uses. Every one passes the robot. None has been approved by a person: they are seeded as `verified`, so none reaches a child until a reviewer approves it. The pipeline has had one small run against a live provider: 12 skills from kindergarten to grade 6 (8 math, 4 reading and language) each produced a `verified` game, 9 on the first draft and 3 after one rewrite the model reviewer asked for, in 50 seconds to 3 minutes each. That is a small trial, not a pass rate. Before that run the model reviewer passed a game only when all six of its answers were yes; measured that way it turned down 14 of 14 shipped games, the five examples the model is shown included, and no live build got through. Sorting what it finds into blockers and notes, it passes 12 of the same 14 and stops two for real content errors. The kit has no sound, so early reading skills use pictures and letters, and open-ended writing skills are represented by a part that can be checked (ordering, choosing, fixing).

**Grades.** Games cover every grade in the skill map. High school courses and bands are stored with a grade number (Algebra 1 and 9-10 as 9, Geometry as 10, Algebra 2 and 11-12 as 11, Precalculus as 12) and can be offered when homework points at those skills. Child profiles cover kindergarten through grade 12, so a high schooler's homework reaches the high school games through the same matching as everyone else's.

**What scales and what does not.** The robot checks a game in a few seconds with no person involved. Review is the bottleneck: 1,533 games for a person to play before children see them. The review page (`/parent/games`) is built for that: tabs for waiting, live and retired with counts, filters for subject and grade, search by title or skill id, and pages of 50, ordered by subject, grade and skill so a reviewer can work through one grade at a time. Start with the grades and skills real homework is hitting rather than the whole map. Many skills marked "needs an adult or AI rubric" in the skill map (open writing, read-aloud fluency, discussion) do not fit an auto-checked game well. Their games check a part that can be checked, and a fuller answer for those skills is still open work.

Known limits: a game shares one JavaScript realm with the kit, so a hostile game could fake what the robot sees; the robot and reviews are quality gates, and the frame is the security boundary. A frozen game can freeze its frame; the page watches a heartbeat and offers a restart. Review screenshots are not stored; reviewers play the game instead.

## Guided lessons

A guided lesson is a two-minute, talked-through walk back over one problem from the child's own page: the problem they slipped on, what the slip was, the idea behind it shown as a picture that moves, and the child finishing that same problem themselves. It ends with one new problem of the same kind that the child does alone, with the picture gone. It sits above the game card on the child's results page when there is one. Most pages get none, and that is by design.

**Lessons are data, not code.** One player (`backend/lessons/engine/player/`) and a kit of 371 tested pieces (`backend/lessons/engine/kit/pieces/`: number lines, fraction bars, grids, balances, tables, and so on) can play any lesson. A model only writes a script: which pieces go on the board, what they do, what the two friends say, and where the child takes a turn. It never writes code that runs in a child's browser.

**When a lesson is built.** When an upload's answers are checked, the server asks for its lesson and its game itself, whoever sent the page in (`backend/lessons/after_upload.py`); the child's results page asks too, and nothing is made twice. A page a grown-up sent in shows on the child's home ("Your grown-up added a page", from `homework_uploads.sent_by`), and the parent's Work page says what was made from each upload. The lesson is built in the background, never while a request waits, and only when all of this holds:

1. The problem is math, readable, answered, matched to a skill, and the gap engine marked the answer incorrect with no teacher's mark disputing it.
2. A separate model call gives the right answer as plain arithmetic, and code re-works that arithmetic exactly. If it does not hold, or the child's answer turns out to match it, there is no lesson. A lesson shows a child their answer beside the right one, so it is only built when two separate checks agree the answer was a miss.
3. The script passes the checker (`engine/checks.py`): every number sentence is re-worked, every turn's right answer is proven, every piece and action exists, nothing is too long, and none of the words Sidekick never says to a child appear.
4. A robot (`scripts/lesson-robot.mjs`) plays the built page in headless Chromium under the page's real policy: once answering the right way, once slipping first, once missing every turn until the lesson shows the answer, and once on a small phone. It only does what a child would: it presses what is on the screen and only ever taps more things on, so a lesson that needs something undone first is stopped. Every run must reach the end with no error, no network request and nothing cut off. Before anything is checked, the player fits words to the box they are written in (a little smaller, then on two lines, then just outside the box) and grows a drawing that would cut its words off; any words that still do not fit stop the lesson, and the writer is told which piece and which words.
5. A second model reads the finished lesson, with pictures of every turn, for what code cannot judge: is everything said true, do the lesson and its trick teach this mistake, would this child understand it.
6. Every spoken line is recorded, then listened back to by a transcription model and compared with its script, with numbers compared as numbers. A line that came out as other words is recorded again once; if it is still off there is no lesson.

**A piece the kit does not have.** When no piece can honestly picture the idea, the writer sends a kit request instead of a script. A model call (`engine/prompts/piece_builder.md`) then writes one new piece for exactly that request, with its own answer cases, and the new-piece gate (`engine/kit/gate.py`) tests it: a safety scan of its code and what it draws, its spec against its code, a try-out with a clock running, its answer cases, every sum it writes worked out again exactly, and a real browser under the lesson page's policy (no errors, readable, every word inside its box and its drawing). A piece the gate sends back goes to the builder again with the reasons, up to three times. A piece that passes joins the kit at once, with no person signing off, and is kept beside the database (`SIDEKICK_KIT_DIR`, with a photo and a change log), so later lessons can use it too. It is always a new piece, so nothing a lesson already uses can change. The writer is then asked again with it, and the lesson goes through every step above like any other. If no piece passes, the request is kept for people and the page gets no lesson (`SIDEKICK_LESSONS_NEW_PIECES=false` keeps it that way always).

A script that fails a check goes back to the writer with the reasons, up to three times. The second reader's notes are sorted by code: only something untrue, a wrong answer key or a discouraging word (its questions 1, 2 and 10) stops a lesson, after its rewrites. When code knows the child's mistake, a lesson or a trick about something else (question 3) stops it too. Any other note is polish: the lesson gets one rewrite to tidy it, polish left after that does not hold it back, and a rewrite that comes back worse leaves the lesson as it was before it. The `lesson build` log line names the steps that sent a script back (`stages=review,polish`), never the reasons. A piece built on the server is held to more until one lesson with it was found clear: someone who sees only the screen has to be able to tell what to tap and why, and the words, the clearness and the fit with the homework (questions 8, 13 and 14) stop the lesson too. A piece that stays unclear is taken out of the kit, and its file is kept in `retired/`. If the writer says no piece can picture the idea, it returns a kit request instead; the request is stored (`lesson_kit_requests`) and that page gets no lesson. Pages with nothing marked incorrect are settled from what is already stored, with no model call.

**What the child's browser gets.** One self-contained page per lesson, in the same kind of locked frame games use: `<iframe sandbox="allow-scripts">`, `default-src 'none'`, scripts by nonce only, `connect-src 'none'`. The lesson's script, only the kit pieces it uses, the fonts and the recorded voice are all inside the page, and it is stored with the lesson (`lessons`, `lesson_audio`), so the lesson a child plays is exactly the one the robot played. Nothing about who the child is goes to a model or into a lesson: the child's name and the family's email are taken out of everything sent, lessons say "you", and a problem that itself contains the child's name is not taught from. The voice (ElevenLabs, or OpenAI when ElevenLabs is not set up or cannot read a lesson) is sent only the lesson's spoken lines.

**The shape follows the mistake.** When code knows the mistake, the brief names one of a few lesson shapes for it (`SHAPES` in `backend/lessons/need.py`): seeing that an answer can't fit, trading on the blocks and on paper at the same time, asking what the story wants before any sign is named, and so on. The writer also hears which skills, pictures and shapes this child's last three lessons used, so the next one looks different.

**One mistake in several problems.** When two or more misses on a page come from exactly the same known mistake, the parent's view of that page says it once at the top (`shared_mistake` in `backend/lessons/service.py`): "The math is right in 3 of these. Picking what to do is the tricky part." Misses with nothing in common get no such sentence.

**Fractions look the way they do on paper.** A script writes `3/7`; the player stacks every fraction, top over bottom, in the lesson, on the board, on the buttons and in the answer boxes, and the voice says "three sevenths" (`engine/say.py`). Dates and units like miles/hour stay as they are. The robot stops a lesson that shows a fraction with a slash.

**The way the class does it.** Two children can have the same problem and need different lessons. A lesson teaches the way the page itself shows: a method named in the directions ("use the distributive property"), a solved example, printed boxes, or a photo of class notes sent along; then the child's own written steps, when that way works; and when there is no clue, the usual way for the skill, never said to be the teacher's (`backend/lessons/method.py`). The ways are the 147 cards in `engine/methods/book.json`, for 608 skills. The plan and the board follow that way's own steps, and a picture leads only when the page or the card does.

**For this child's grade.** The same problem can be on a fourth grader's page and on a seventh grader's. The math stays the same; the words, the length of a sentence and the number of steps follow the child's own grade (`backend/lessons/level.py`). It is the only thing about the child that goes to the writer.

**Clear at a glance.** The card and the speech bubble never ask for two different things at once, nothing looks picked before a tap, and a small thing to tap has finger room round it (`clear_errors` in `engine/checks.py`, and the robot). The new problem at the end is no harder than the child's own.

**Show me another way.** Every step a child has to get right has this button. Nothing is written ahead. When it is pressed, that one step is explained in another kind of way: a plain picture when the lesson works on written lines (or the other way round), then the same step with tiny numbers, then another method. It takes under a minute, with a friendly message and a way back at any time. It is checked, played and voiced like a lesson, laid over it, and the child comes back to the very same step. It never gives the answer away and is never a miss (`backend/lessons/another.py`, up to 12 new ones a family a day). Each press is kept with the skill and the picture on the board; `python -m backend.lessons ways` lists which pictures children ask to see another way most, so the first version can be fixed.

**What a lesson is called.** When the child's answer is exactly what a known mistake gives, the lesson's card names what to learn from that mistake in a child's words ("Sharing equally, not taking away"), not the question's topic (`backend/lessons/need.py`). `need_for_upload` in `backend/lessons/service.py` gives that one need of an upload to anything else that should follow it. What the child got right or wrong still counts on the question's own skill.

**Looking back first.** A lesson opens on the problem it is about: where it is from ("Puzzle 9 from your practice, Equal groups, Dec 30"), the problem with its picture and choices, "You said 987", the steps the child wrote, and what went wrong. The mistake is named only when the child's answer is exactly what that mistake gives ("It looks like you added. This one needs multiplying."); otherwise it says what can be seen ("That is much too big."), and never the right answer. `backend/lessons/lookback.py` works it out from what is stored each time a lesson is shown, with no model, so lessons made before it have it too. During the lesson the chip over the board opens the same thing.

**A child is never stuck.** The Hint button helps a little more with each press: first the lesson's own hint while the board lights up where to look (or a few wrong answers go away), then one bit of the work done with a little hand, then **Show me**. **Start over** puts the board back as it was when the turn began. Pressing Check before doing anything says what to do and is not a miss. On a board, only what the child adds is compared with the answer, so squares the lesson shaded earlier never make a right answer count as a miss. What does not belong hops off again after a try. After three misses on a turn, or a minute, the Hint button turns straight into **Show me**: the answer goes up and the lesson goes on. **Sound** in the lesson bar silences the voice and the chimes and turns the words on; the choice is kept on the device and shared with the practice puzzles (`components/lesson-sound.ts`).

**How many a day.** `SIDEKICK_LESSON_BUILDS_PER_DAY` counts from midnight (`timezone` in `backend/gap/config.json`). A lesson that did not work out gives its place back, up to two tries for each lesson a day, and no early answer keys are made once the day is used up. One more lesson per child, the latest asked for, is kept and made when the next day starts, so the child can be told "Your next lesson will be ready tomorrow." "Used up" (`daily_limit`) and "this page needs none" (`nothing_to_teach`) are different replies.

**What a lesson changes.** Nothing but a record that it was watched (`lesson_views`). It does not move a skill's status and adds no evidence about the child's work. Deleting an upload deletes its lesson, sound and records with it.

```bash
npm run db:migrate                 # adds the lesson tables (migration 015)
npm run lessons:kit                # rebuilds the kit's generated files after a change to kit/pieces or kit/helpers.js
npm run lessons:verify             # checks and plays every lesson script in engine/lessons with the robot
backend/.venv/bin/python -m backend.lessons robot backend/lessons/engine/lessons/area-inside.json --shots /tmp/area
npm run lessons:smoke              # one whole build from a made-up page with the real model, robot and voice; saves nothing
backend/.venv/bin/python -m backend.lessons smoke --page homework --another 2 --show words   # the problem that confused a real child, in plain words
backend/.venv/bin/python -m backend.lessons ways                 # which pictures children ask to see another way most
backend/.venv/bin/python -m backend.lessons retire <piece> --look # what a piece built on the server is, and which lessons use it; without --look, take it out of the kit
backend/.venv/bin/python -m backend.lessons status
backend/.venv/bin/python -m backend.lessons recheck --limit 20   # play stored lessons again and list any a child cannot finish; changes nothing
```

Settings, all in `backend/.env.example`: `SIDEKICK_LESSONS_ENABLED` (default `false`; no child sees a lesson until it is on), `SIDEKICK_LESSONS_AUTOBUILD` (default `false`; build in the background when a results page asks), `SIDEKICK_LESSONS_REVIEW` (default `true`; the second reader), `SIDEKICK_LESSONS_SUBJECTS` (default `math`; reading answers cannot be re-worked by code, so reading lessons are not switched on), `SIDEKICK_LESSON_BUILDS_PER_DAY` (default `5` per family), `SIDEKICK_LESSON_VOICE` (`elevenlabs`, `openai` or `silent`; empty picks `elevenlabs` when `ELEVENLABS_API_KEY` is set), `ELEVENLABS_API_KEY`, `LESSON_ELEVEN_MODEL`, `LESSON_ELEVEN_VOICE`, `LESSON_ELEVEN_VOICE_TRICK`, `LESSON_TTS_MODEL`, `LESSON_TTS_VOICE`, `LESSON_TTS_VOICE_TRICK`, `LESSON_STT_MODEL`, `LESSONS_MODEL` (defaults to `GAMES_MODEL`, then `VISION_MODEL`), `LESSONS_REVIEW_MODEL` (the second reader; defaults to `VISION_MODEL`, because it is sent pictures), `LESSONS_TIMEOUT_SECONDS`, and `SIDEKICK_LESSONS_SMOKE` (run the smoke build once when the server starts). Building needs the `robot` image (Node and Chromium). `GET /api/lessons/health` is public and reports what is switched on, how many pieces the kit has, whether the robot can run, and counts of lessons and jobs; it says nothing about any family.

A lesson build is about 4 to 7 model calls plus the voice, and takes one to three minutes. New kit pieces are still written and checked in the lesson lab outside this repo and copied into `kit/pieces`; the app does not write pieces by itself.

## Privacy, storage, and configuration

Account sessions, parent PINs, ownership checks, sibling isolation, profile switching, CSRF, and route protection remain in force. State-changing API requests require an exact trusted `Origin` and a session-bound `X-CSRF-Token` obtained from `GET /api/auth/csrf`. Parent mode expires after 30 idle minutes (scrolling counts as being there); the PIN page then says why, and the PIN leads back to the same child and page. Parent mode opens only in the browser tab where the PIN was entered: every other tab, and any new one, shows "Parent mode is open in another tab" with a way back to the profiles or to the PIN, which closes it there. Refreshing the parent's own tab asks for the PIN again. The session itself belongs to the browser, so this is about what a tab shows, not a second lock. Five wrong PINs lock the account gate for five minutes; the page counts the wait down and offers the way in that does not wait, the account password or Google. Passwords and PINs use Argon2id. Keep `PASSWORD_POLICY=strict`, HTTPS, and secure cookies before a pilot; local development explicitly uses `APP_ENV=development`, `PASSWORD_POLICY=dev`, `COOKIE_SECURE=false`, and `TRUSTED_ORIGINS=http://localhost:3000`.

**When the connection drops.** Each page checks its session every 15 seconds and when its tab comes back into view. A check that does not get through changes nothing on the page: a small "Reconnecting…" note shows while it tries again. The whole page is replaced only on the first load, after a real log out, or when parent mode has to lock. A page being read is picked up again by its request key, also after a refresh. Errors shown to a family are only ever sentences written for them (`FriendlyError` and `serverMessage` in `lib/account-api.ts`); an API address opened directly in the browser gets a small friendly page instead of JSON (`backend/accounts/pages.py`).

Original uploads and rendered pages are retained privately under the database directory's `uploads/` by default (`backend/data/uploads/`). Opaque filenames, mode 0600 files, and a mode 0700 directory are used. This location is Git-ignored and outside public assets. Override `SIDEKICK_PRIVATE_UPLOAD_DIR` only with another private, ignored directory, preferably outside the repository. Files are retrieved through authorized routes, never public URLs.

Parent deletion removes an upload's original/pages, problems, and linked student work evidence, then recomputes affected states. Historical diagnostic/practice records are retained privately; the retired workflow cannot resume them. A game run keeps its record when its originating upload is deleted; the upload link is cleared. Deleting a child cascades its private learning and game records, removes rows and recordings left from the retired activity system, and cleans its private files. There is no automatic retention deadline; parents delete retained uploads explicitly. Backups need the same privacy controls.

Before model image calls, EXIF metadata is stripped and the top 6% of each page is masked by default. Known names/account identifiers and obvious email addresses are redacted from text model payloads. **This is not complete image de-identification:** names elsewhere in an image can reach the configured provider, and masking can hide a title or question. Model prompts treat uploaded work/catalog content as data. Private audits store internal references, task/model/prompt/catalog versions, outcome/confidence, and short redacted explanations. Ordinary errors/logs exclude uploaded page content, provider bodies, credentials, and filenames.

| Backend setting | Default | Supported range / effect |
| --- | --- | --- |
| `SIDEKICK_PRIVATE_UPLOAD_DIR` | Database sibling `uploads/` | Private storage, outside `public/` |
| `SIDEKICK_MAX_UPLOAD_MB` | `10` | 1–30 MiB for the learning upload API |
| `SIDEKICK_MAX_PDF_PAGES` | `6` | 1–12 pages |
| `SIDEKICK_MAX_PAGE_PIXELS` | `24000000` | 4,096–24,000,000 rendered pixels/page |
| `SIDEKICK_MAX_TOTAL_PIXELS` | `72000000` | 4,096–144,000,000 rendered pixels/PDF |
| `SIDEKICK_PDF_TIMEOUT_SECONDS` | `20` | 2–60 seconds, isolated renderer CPU/wall deadline |
| `SIDEKICK_PDF_MEMORY_MB` | `1024` | 256–2,048 MiB process memory ceiling where supported |
| `SIDEKICK_HEADER_REDACTION_FRACTION` | `0.06` | 0–0.2 of page height; zero disables masking |
| `SIDEKICK_CHECK_ALL_WORK` | `true` | Every written math answer is checked against the child's work: the reader works the problem out, compares, and says how far the work got. `false` goes back to exact math only |

The PDF renderer rejects encrypted/invalid/oversized files and caps rendered output at 128 MiB. Photos also pass the reader's JPEG/PNG/WebP/HEIC/HEIF integrity, single-frame, minimum 64-pixel dimension, and 25-megapixel checks. A photo above 24 megapixels, such as the standard 5712 by 4284 photo of a recent iPhone, is halved on the way in, so it needs no more memory than a smaller one; the original is kept as it was sent. Both upload APIs use the configured size bound. Limits apply before provider calls. The renderer is a bounded local process, not a hardened isolation service.

## API and extraction contract

The product calls uploads **Student work** and explicitly welcomes worksheets, quizzes, tests, and other schoolwork. Existing internal `homework` identifiers, database tables, `/kid/homework` links, and the extraction contract’s `worksheet` field stay unchanged for compatibility. This wording change does not alter stored records or interpretation of printed source text.

`POST /api/extract` retains the authenticated multipart `file` extraction response: `worksheet`, `problems`, and `source`. [Pydantic models](backend/models.py), [JSON Schema](backend/schema.json), [TypeScript types](lib/extraction.ts), and [fixtures](fixtures/README.md) document the contract. Every transcribed field is `{ "text": "legible text or null", "uncertain": false }`; partial text is retained with `uncertain: true`. Completely unreadable final/selected answers normalize answered status to unclear. Extraction never replaces a student's incorrect work with a solution.

`POST /api/images/preview` accepts one multipart `file` from the authenticated active child and returns a validated, metadata-free PNG for HEIC/HEIF previews. It requires CSRF, applies the same file and image limits, rechecks the active profile after conversion, and sets `Cache-Control: no-store`. Preview conversion stays in memory; it creates no upload record and makes no model call.

The student-work API adds:

| Route under `/api/learning` | Purpose |
| --- | --- |
| `POST /kid/uploads` | Store/process active child's multipart `file`; optional `Idempotency-Key` |
| `GET /kid/uploads`, `GET /kid/uploads/{id}` | Resume list and processing/extraction results |
| `GET /kid/uploads/sent/{key}` | The upload sent under this `Idempotency-Key`, for a phone that lost its connection while a page was being read |
| `POST /kid/uploads/{id}/retry`, `GET /kid/uploads/{id}/file` | Resume processing or authorized original retrieval |
| `/parent/{kidId}/uploads` and `/{id}` variants | Equivalent explicitly selected-child parent operations; `DELETE .../{id}` deletes |

The parent portal reads `GET /api/parent/dashboard/{kidId}`: each skill with its status, its parent-facing `area` and why it has that status, plus the counts from uploaded student work.

Kid responses contain extraction; detailed mapping, grading, signatures, and learning states belong to authorized parent routes. API errors retain `{ "error": { "code": "...", "message": "..." } }`, use safe messages, and responses are `Cache-Control: no-store`.


The games API is separate from retired practice routes:

| Route under `/api/games` | Purpose |
| --- | --- |
| `GET /kid/suggestion?uploadId=...` | What the active child can play for a completed upload: `ready`, `in_review`, `building`, `none`, or `off` |
| `POST /kid/request` | Queue a background build when autogeneration is on and the skill has no game |
| `POST /kid/start` | Start or resume an idempotent child-owned run of the approved game |
| `GET /kid/runs/{id}`, `GET /kid/runs/{id}/frame` | The run, and the self-contained locked document the game plays in |
| `POST /kid/runs/{id}/finish` | Save the result once, checked against the run's message token |
| `GET /parent/{kidId}/history` | The selected child's game runs after parent authorization |
| `GET /review/me`, `GET /review`, `GET /review/{id}`, `GET /review/{id}/frame` | Reviewer check, the filtered and paged review list, one game, and its playable frame |
| `POST /review/{id}/decision` | Approve or retire a game (reviewers only, parent PIN required) |

The routes of the retired activity system (`/api/activities/...`) and its page (`/kid/activities/...`) no longer exist.

## Verification and evaluation

```sh
npm run test:backend
npm run typecheck
npm run build
npx playwright install chromium
npm run test:e2e
npm run gap:evaluate
# Explicit provider calls using the same retrieval/grading/mapping/signature pipeline:
npm run gap:evaluate:live
# Include synthetic case IDs and expected/actual decisions, without uploaded page text:
npm run gap:evaluate:live -- --details
# Play every shipped game with the robot (about an hour), or one slice of them:
npm run games:verify
npm run games:verify -- --subject math --grades 3
```

Stop servers on ports 3000/8000 before Playwright; its configuration starts isolated servers. Unit/integration tests stub model calls and use temporary databases. Coverage includes authentication/PIN/CSRF, extraction preservation, invalid images/PDFs, provider failure and retry, child/account isolation and profile changes, catalog reseeding/history, distinct student work observations, retired-workflow enforcement, historical-data preservation, and real dashboard data. Browser journeys verify that the old Practice URL redirects, retired APIs cannot start questions, and private student work upload/retrieval/deletion still works. Game verification covers which skill an upload points at, the approval gate, the locked frame, the robot player, seeding and review at library size, and a browser journey from an uploaded page to a finished game and the parent's history.

`data/evaluation_homework.json` contains 27 synthetic Math/ELA examples with expected mapping or abstention, correctness, and signature labels, including mistakes/slips, equivalent fractions, blanks, unreadable responses, shared context, missing context, and ambiguous multi-skill work. The offline command validates cases and catalog IDs; it does **not** measure model accuracy. The live command creates a temporary database/catalog and reports mapping coverage, accuracy among accepted mappings, grading accuracy, eligible incorrect signature accuracy, and provider failures. Missing credentials exit with setup instructions. No real student data is used.

Verification on this revision covers **405 backend tests**, including Google authentication, email ownership/recovery, worker leases, quotas, and backup restoration (plus 1,528 per-game robot tests behind `SIDEKICK_GAMES_VERIFY_LIBRARY=1`), **all browser cases** (core journeys and three email verification/recovery journeys), TypeScript, and the production build. Google tests exercise real OAuth token parsing and signed ID-token verification with synthetic keys and mocked HTTP; browser journeys cover new Google signup/PIN setup and reset, explicit linking that preserves an existing family, and cancellation. The other browser cases cover accounts and the PIN gate, the worksheet reader (including the slow-reader proxy, retry and HEIC cases), student-work observations, the parent's skill map, the top bar staying put between a child and a parent, the review page at library size, and three game journeys: a waiting game stays hidden until a parent approves it in the review page and is then played to the end with real taps and drags inside the locked frame; a reading page leads to its own game and a second visit resumes the same run; and a page with no reliable skill match shows the reading and no card. Provider decisions are explicitly controlled fixtures in isolated databases/private folders; production APIs/auth remain intact. Headless tests cannot exercise the native macOS Photos dialog itself, and real Google sign-in still needs the OAuth configuration above.

The whole library was last replayed by the robot on a fresh database with 1,533 of 1,533 games passing; the game files, the kit and the robot have not changed since. Robot verification does not constitute human game approval or establish real-child learning or broad model reliability; live-generation smoke observations are described in the Games section.

The earlier activity system (fixed controls composed per request, its library, coverage map and live verification reports) was removed in favor of games. Its last version is in the git history at commit `d6f84a4`.

The earlier [structured-decision evaluation](data/evaluation_report.json) records zero provider failures, 22/27 accepted mappings (all 22 correct), 27/27 grading matches, and 5/7 signature matches. All five expected mapping abstentions were retained. These observations never override correctness.

This is an initial smoke evaluation: the 27 answer/status variants use only 12 unique question texts, with seven positive stems largely taken from the catalog. It measures decisions after transcription, not OCR accuracy or general classroom performance, and does not calibrate confidence scores. The historical [separate live smoke report](data/live_smoke_report.json) covers synthetic Math/ELA photos and the now-retired practice-item generation workflow: three addition items passed deterministic checking, independent solving, and alignment; three fraction items were aligned but correctly retained for adult adjudication. A follow-up Math photo retained the incorrect fraction after an initial exact-string comparison did not match; transcription can vary. Both subjects distinguished blank and unreadable responses. The generation results are retained as historical validation, not an active product feature. Broader transcription accuracy remains unmeasured. Missing contexts, unsupported interactions, unsafe source links, and lexical retrieval remain draft-data limitations.

Formal mastery judgments, tutoring chat, payments, expanded grade profiles, and the approved parental-consent/privacy program remain separate milestones. Account email flows are implemented; live delivery still requires SMTP setup and staging verification.
