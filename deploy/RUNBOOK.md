# Sidekick staging and production

This package prepares a persistent, single-host pilot deployment. It does not move
DNS, purchase hosting, or replace the existing Vercel site. `www.sidekickedu.com`
and the apex domain currently point to an existing Vercel application; keep that
site in place until a backend host and a tested release are selected.

| Environment | Branch | Public origin | Compose project |
| --- | --- | --- | --- |
| Staging | `staging` | `https://staging.sidekickedu.com` | `sidekick-staging` |
| Production | `main` | `https://www.sidekickedu.com` | `sidekick-production` |

Each project has its own database/uploads, backups, TLS state, credentials and
worker. Staging uses synthetic family data. Never copy production databases,
uploads, Google client secrets, SMTP accounts or model keys into staging.

## What is already prepared

- Next.js standalone production image; no development server in the release.
- FastAPI image with pinned Python dependencies and private persistent storage.
- Separate durable worker using the same environment's SQLite database.
- Caddy TLS proxy that keeps API traffic on the application's origin. The API and
  worker have no published host ports. Caddy handles public `/api/*` traffic
  directly, preserving the client IP used by authentication throttles.
- Fixed staging/production templates and a launch validator that rejects mixed
  domains, insecure cookies, disabled approval, missing credentials and unbounded
  hosted-use limits. Password signup starts disabled; Google signup is available
  when its environment's OAuth client is configured.
- Consistent database/private-file backups and restore verification using
  `backend.maintenance`. Existing data is never overwritten by restore commands.
- GitHub CI for application/browser tests, production builds, configuration
  validation, and Linux container/worker smoke tests. Base images and action
  versions are pinned; dependency upgrades should be reviewed deliberately.
- A manual release-bundle workflow requiring successful CI for the exact commit
  and the appropriate environment branch. It packages tracked source only and
  does not deploy or switch public traffic.

## Owner decisions before external users

1. Choose a persistent Linux host, region, storage capacity, and spending limit.
   The supplied edge configuration assumes separate staging and production hosts
   with ports 80/443 available. A single host requires a shared TLS ingress that
   routes the two hostnames to their isolated projects; starting both supplied
   edge services on the same default ports will conflict.
2. The requested production address is `www.sidekickedu.com`. Keep its current
   Vercel site serving until the replacement release is tested, then perform a
   deliberate cutover. If retaining a Vercel frontend, provision the durable
   API/worker/storage separately and validate the complete trusted-proxy chain;
   the current local SQLite/filesystem backend must not run on ephemeral storage.
3. Create distinct Sidekick Google projects/clients for staging and production,
   complete their branding and public-audience configuration, and register:
   - `https://staging.sidekickedu.com/api/auth/google/callback`
   - `https://www.sidekickedu.com/api/auth/google/callback`
   The existing local client is registered for localhost and uses its project's
   Touchgrass branding. A different client in that same project still shares its
   project branding. Do not copy that client into the production template.
4. Choose and configure outbound email. Existing password users must verify their
   email in production, and password recovery needs delivery even while new
   password signup is disabled. Set `PASSWORD_SIGNUP_ENABLED=true` only after
   SMTP delivery, verification and recovery have passed a real staging check.
   To close the app to everyone but named people, set `ALLOWED_LOGIN_EMAILS` to
   their emails, separated by commas. Anyone else is told Sidekick is not open to them yet, and is recorded in
   the `blocked_logins` table. Leave it unset to let anyone in.
5. Approve child-data consent, privacy notices, provider terms, retention periods,
   deletion/export policy, and backup retention/off-site encryption. A Google
   login or parent PIN does not by itself implement parental consent. This
   runbook supplies no legal claims or fictional privacy policy.
6. Choose verified staff reviewers and approve the actual games offered to the
   pilot. Keep automatic generation off initially. Per-family processing counts
   are not provider dollar budgets; configure provider spending alerts/caps too.

## Prepare a host

Install a current Docker Engine with the Compose v2 plugin, Git, and Python 3.
Use a persistent disk with capacity monitoring. Restrict host access, keep system
updates current, and allow only the required administration and HTTPS ports.
The backend and worker run as UID/GID `10001`; new named volumes inherit their
private directory permissions from the image. If substituting bind mounts,
create and chown the private directories explicitly before launch.

Check out the exact commit whose CI run passed. On the staging host:

```sh
git checkout staging
cp deploy/staging.env.example deploy/staging.env
chmod 600 deploy/staging.env
# Fill in the host's own Google, model, TLS contact, and optional SMTP settings.
bash deploy/manage.sh staging validate
bash deploy/manage.sh staging build
bash deploy/manage.sh staging init
bash deploy/manage.sh staging up
bash deploy/manage.sh staging status
```

On the production host use the tested `main` commit and replace `staging` with
`production`. Both templates apply production security rules. `init` explicitly
runs migrations and the curriculum import; it never seeds the demo account.
The supplied Google/AI credential fields are intentionally blank. No secret is
baked into either image, and the frontend receives only its internal backend URL.

`SIDEKICK_ENV_FILE=/absolute/path/to/file.env` can select a host-managed env file.
The wrapper fixes the Compose project name independently of that file. Use the
wrapper for all operations to avoid accidentally selecting another stack's data.
Never run `docker compose down --volumes` against an environment you intend to keep.

The Next build serializes its rewrite destination as `http://api:8000`, and both
isolated stacks use that private service alias. `lib/server-account.ts` reads the
same URL at runtime. A deployment with a different backend topology needs its
own build/configuration and an end-to-end cookie/proxy check.

## DNS and TLS cutover

The authoritative DNS provider is external to this repository (currently
Namecheap). After the selected host is running and tested, add the exact records
returned by that host/provider. Do not replace the zone or unrelated MX/TXT
records. No DNS targets are guessed here because the backend host is undecided.

For a full-stack host, point each approved hostname to that environment's host;
Caddy obtains and renews its certificate once public DNS and ports 80/443 reach
it. The Caddy configuration only serves its selected hostname. Decide separately
how the apex `sidekickedu.com` should redirect to `www.sidekickedu.com`; preserve
the current live apex route until the cutover is approved.

Before opening registration, verify real Google sign-in on staging and
production, including cancellation, existing-family linking, PIN setup/reset,
logout, cross-tab profile changes, and browser history. Test real verification
and recovery email delivery without sending mail to unrelated users.

## Game library and worker

The normal API/worker image has no Chromium. Approved stored games still play
inside the locked iframe. Use the separate robot tool image to seed a small
review queue; only reviewer approval makes seeded games available to children:

```sh
bash deploy/manage.sh staging games seed --subject math --grades 3
```

The tool image includes the matching Node/Playwright dependencies and Chromium.
It can be large. For later automatic game generation, set
`BACKEND_IMAGE_TARGET=robot` and deliberately enable
`SIDEKICK_GAMES_AUTOGENERATE=true`, rebuild the API/worker, and set provider
budgets first. Keep `SIDEKICK_GAMES_REQUIRE_APPROVAL=true` in every hosted stack.

Only one worker is recommended for this SQLite pilot. The worker's heartbeat is
checked by its container health check and `/api/ready`; `/api/health` is liveness.
Use `bash deploy/manage.sh staging logs worker` for redacted worker diagnostics.
A multi-host or autoscaling release needs a shared database/storage migration
and an independently sized worker topology before increasing replica counts.

## Backups and restore drills

```sh
bash deploy/manage.sh staging backup
```

The wrapper stops the environment's API/worker while taking a consistent
snapshot, then restarts only the services that were previously running. The
application's backup engine checks referenced private files and computes a hash
manifest; the wrapper immediately exercises its restore/integrity path.
Snapshots are private directories on the environment's separate `backup-data`
volume, each containing `database.sqlite3`, `uploads/`, and `manifest.json`.

A second volume on the same host is not disaster recovery. The live app also makes
a copy every night by itself: see "Nightly backups" under Railway below.

Restore into a NEW data directory or volume using the same tested image:

```sh
# Run inside the environment's maintenance container with snapshot/target mounts.
python -m deploy.backup verify /var/backups/sidekick/SNAPSHOT_DIRECTORY
python -m deploy.backup restore /var/backups/sidekick/SNAPSHOT_DIRECTORY --destination /new-data
```

The deployment wrapper names the restored database `sidekick.db`, matching the
Compose template. Check the restored environment's migration/worker readiness
and authorized original-file retrieval before switching a live volume. Restore
refuses an existing destination; the runbook does not provide a destructive
overwrite command. For rollback, prefer the previous tested image. If a schema
change is not backwards compatible, restore the complete corresponding backup
to a new isolated volume and test it before switching traffic.

## Release gates and monitoring

Open feature PRs into `staging`, test there, then promote a reviewed PR into
`main`. Require the `Application checks`, `Browser journeys` and `Container smoke`
CI jobs. No approval is required (the owner's choice, Dec 31, 2026). Configure
GitHub's `production` environment to require review and restrict its deployment
branch to `main`; restrict `staging` to its matching branch. The release workflow
checks the exact commit's successful CI conclusion before packaging it.

GitHub asks the live app every ten minutes whether it is well, and tells the
founders when it is not: see "Alerts" under Railway below. In Railway's log a line is
tagged as an error only when a family lost something (`backend/log.py`). Caddy request access logs
and Uvicorn access logs are disabled to avoid persisting OAuth codes/query
strings and private work in general-purpose logs. Add redacted monitoring with
the selected service rather than turning on raw request/body logging.

Source bundles, images, deployment templates, a GitHub branch, and a successful CI
run do not establish that a staging website has been deployed. Record the exact
host, commit, image IDs, migration versions, tested HTTPS URL and backup snapshot
in the release record when a real environment is brought online.

## Railway (private pilot)

A Railway project can run the same images without Caddy: Railway terminates TLS.

- `api` service: `Dockerfile.api`, a volume mounted at `/var/lib/sidekick`,
  `RAILWAY_RUN_UID=0` (Railway volumes are root-owned), no public domain. Volumes
  are not mounted during pre-deploy commands, so migrations run in the start command:
  `tini -- sh -c "umask 077 && python -m backend.accounts migrate && python -m backend.gap seed-catalog && exec python -m uvicorn backend.main:app --host '' --port 8000 --proxy-headers --forwarded-allow-ips '*' --no-access-log"`.
  A Railway start command replaces the image's entrypoint, so `tini --` must lead it: without an init process nothing
  reaps the game robot's finished browser processes. On Dec 6 they piled up to 943 zombies against the container's
  1,000-process limit, and new browsers could no longer start.
  `--host ''` listens on IPv4 and IPv6: Railway's private network uses IPv6 and its
  health check uses IPv4 (`--host ::` would be IPv6-only). Health check path: `/api/ready`.
- `web` service: `Dockerfile.web`, public domain on port 3000, and
  `BACKEND_URL=http://api.railway.internal:8000` (used at build and at runtime).
- One API replica only (SQLite). Set `SIDEKICK_PROCESSING_MODE=inline` so the API
  processes uploads itself; a separate worker cannot share the API's volume.
  It then also makes the lesson and the game for a page a parent sent in, and every five minutes it looks for a lesson
  that was kept for a new day (`backend/lessons/after_upload.py`). A lesson that a restart cut off is started again a few
  seconds after the api is back. The app is still away for a minute or so on every api deploy: a volume can only be used by
  one copy of the api at a time.
- Railway builds the last Dockerfile stage (`robot`), so the api image has Chromium for game builds and seeding.
  Load the shipped games from the api service's console with
  `nohup python -m backend.games seed --workers 1 > /var/lib/sidekick/seed.log 2>&1 &`. On a 1 GB plan, two workers
  ran out of memory (Chromium tabs were killed). A browser that cannot start skips that game and a rerun retries it.
- Homework games: with `SIDEKICK_GAMES_AUTOGENERATE=true`, a model, and `SIDEKICK_GAMES_NEW_EVERY_UPLOAD=true`, every
  upload gets a game written from its own questions. Each uses one of the family's `SIDEKICK_GAME_BUILDS_PER_DAY`
  (5 in production unless set); after that, and when a build is turned down, the skill's usual game is offered.
- Model provider: with `ANTHROPIC_API_KEY` set on the api service, Claude answers every model call (reading, the
  skill-gap steps, games, lessons); without it the `VISION_*` settings do. Adding or changing the variable redeploys the
  service. The deploy log then says `model provider: claude ...` and, a few seconds later, one `claude check ok ...`
  line per Claude model, or `claude check failed ...` with the HTTP status and Claude's short error label. If Claude
  turns the key down (a wrong key, no credits) while `VISION_API_KEY` and `VISION_MODEL` are still set, the server goes
  back to those by itself and the log says `ANTHROPIC_API_KEY is set but not in use`. Keep the `VISION_*` variables:
  they are that safety net and the lesson voice. To go back on purpose, set `SIDEKICK_MODEL_PROVIDER=openai` or remove
  the key. Families' pages then go to a different company, so the provider approval in the launch checklist above
  covers Anthropic as well.
- Guided lessons: set `SIDEKICK_LESSONS_ENABLED=true` and `SIDEKICK_LESSONS_AUTOBUILD=true` on the api service. The
  writer and the second reader use the model provider above; the voice (`gpt-4o-mini-tts`) and the listen-back
  (`gpt-transcribe`) always use the `VISION_API_KEY` account. They share the robot's browser, one at a time with game builds. To check them after a deploy without any family's homework, set
  `SIDEKICK_LESSONS_SMOKE=true`, wait for the `lesson smoke {...}` line in the deploy log (`"status":"built"` is a
  pass), then set it back to `false`: it spends model calls on every start. `all` builds twelve made-up pages across
  grades (about half an hour and about two dollars of model use) and ends with a `lesson smoke-done` line.
- Use the staging template's values with the Railway web domain in `APP_PUBLIC_URL`,
  `FRONTEND_ORIGIN`, `TRUSTED_ORIGINS` and `GOOGLE_REDIRECT_URI`. Keep
  `SIDEKICK_GAMES_REQUIRE_APPROVAL=true` and use synthetic family data only.

### Nightly backups

The api makes a copy of the database, the families' private files and the lesson pieces built on the server, every night
from 08:00 UTC (3 or 4 AM in Georgia), or when it starts if the last one was missed. It sends the copy to the `backups`
storage bucket, reads it back and really restores it into a folder it throws away. Only then does it delete older copies
(`backend/offsite.py`). The log says `backup made=... checked=restored`, or `backup failed error=...`, and then it tries
again half an hour later.

- Kept: one copy for each of the last 7 days and one for each of the last 4 weeks. What a family deletes is gone from every
  copy after about four weeks. The privacy policy has to say so.
- The bucket is private, but it is in the same Railway account as the app. It covers a broken disk, a bad deploy and a
  mistake. It does not cover losing the Railway account.
- While the database and files are copied, nothing else can be saved for a few seconds.

From the api service's console:

```sh
python -m backend.offsite list
python -m backend.offsite take
python -m backend.offsite restore --output /var/lib/sidekick/restored
```

`restore` never touches the live data. It makes a new folder with `database.sqlite3`, `uploads/` and `kit/`. To switch the
app to it, set these on the api service and deploy. To go back, put the old values back.

```
DATABASE_URL=sqlite:////var/lib/sidekick/restored/database.sqlite3
SIDEKICK_PRIVATE_UPLOAD_DIR=/var/lib/sidekick/restored/uploads
SIDEKICK_KIT_DIR=/var/lib/sidekick/restored/kit
```

### Alerts

`.github/workflows/watch.yml` runs `deploy/watch.py` every ten minutes. It opens a GitHub issue, assigned to both founders so
GitHub emails them, when the app does not answer for three minutes, when the disk is more than 80% full, when the newest
backup is a day and a half old, or when three pages stopped on our side in an hour. It closes the issue when the problem is gone. GitHub may start a run some minutes late, and
switches schedules off when the repository had no activity for 60 days (turn it on again under Actions). To see whether the
emails arrive, run "Watch the app" by hand under Actions with the test box ticked.

### Disk

The volume can grow without a restart (Railway, `api-volume`, Settings, Live resize), up to the plan's limit, and never
shrink. `/api/ready` adds `"attention": ["disk"]` above 80%.

### Package check

`.github/workflows/packages.yml` looks for known security problems every Monday, in `backend/requirements.lock` and
`package-lock.json`. To see what it found:

```sh
pip-audit --requirement backend/requirements.lock --no-deps --disable-pip --ignore-vuln CVE-2026-137940
npm audit
```

Python packages are updated by hand: change the version in `backend/requirements.lock` (and the range in `requirements.txt`
if it is outside it), then run the backend tests. `.github/dependabot.yml` covers the web packages, the GitHub Actions and
the images.
