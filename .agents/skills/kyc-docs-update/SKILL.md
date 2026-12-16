---
name: kyc-docs-update
description: Regenerate or update the KYC & AML user guides in docs/kyc (Markdown plus screenshots) from the running app after code changes. Use when asked to update, refresh, re-run or rebuild the KYC documentation or its screenshots.
user-invocable: true
---

# Update the KYC & AML user guides

The guides in `docs/kyc/` describe the app as it runs. The application is the source of truth. This skill re-runs the pipeline that produced them, either for everything or only for what a code change touched.

Arguments (optional, free text): `full` to redo every guide, a list of guide numbers (`03 08`), `screenshots` to only re-shoot images, or nothing to work out what changed since the guides were last committed.

## What exists

| Thing | Where |
|---|---|
| Guides | `docs/kyc/README.md`, `docs/kyc/NN-*.md` |
| Images | `docs/kyc/images/<guide>/` |
| Screenshot tool | `docs/kyc/_capture/` (read its `README.md`) |
| One manifest per guide (regenerates that guide's images) | `docs/kyc/_capture/manifests/<guide>.json` |
| Demo data seed, removal and record index | `docs/kyc/_capture/seed/` (`README.md`, `demo-data.json`) |
| Shared writer brief | `docs/kyc-aml/docs-pipeline/WRITER-BRIEF.md` |
| Guide scopes, and which code paths feed which guide | `docs/kyc-aml/docs-pipeline/GUIDES.md` |
| Research fact sheets (baseline, with code citations) | `docs/kyc-aml/docs-pipeline/research/R1..R6-*.md` |
| Known app gaps | newest `docs/kyc-aml/KYC_GAP_ANALYSIS_*.md` |
| PDF builder (Markdown guides to branded PDFs) | `docs/kyc/_capture/pdf/` (`node build.js`), output in `docs/kyc/pdf/` |
| Logins (never in the repo) | `~/.config/applyon-kyc-docs/auth/` |

## Starting from a clean checkout

The repo holds everything except installed packages, the browser, the logins, the demo records and the PDFs. Check each and restore what is missing before the steps below.

| Missing | How to tell | Restore |
|---|---|---|
| Capture tool packages | no `docs/kyc/_capture/node_modules` | `cd docs/kyc/_capture && PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD=1 npm ci` |
| PDF builder packages | no `docs/kyc/_capture/pdf/node_modules` | `cd docs/kyc/_capture/pdf && npm ci` |
| Browser | no `~/.cache/ms-playwright/chromium-*` | `cd docs/kyc/_capture && npx playwright-core install chromium` |
| Logins | no `~/.config/applyon-kyc-docs/auth/accounts.json` | ask the user with a private prompt (step 1 below). `demo-users.json` (demo staff passwords) is written inside the container by a first seed run and has to be copied out (see `docs/kyc/_capture/seed/README.md`); if the demo staff already exist and the file is lost, remove the seed (`remove_seed.py`) and run it again. The tool rebuilds `permission-map.json` and `test-account-original.json` itself |
| Demo records | `run_verify.py` fails (step 4 below) | run `seed/run_seed.py` |
| PDFs | `docs/kyc/pdf/` is empty (PDFs are not committed) | `node build.js` in `docs/kyc/_capture/pdf/` |

Quick checks that the tools work before a long run: `node capture.js shoot manifests/_smoke.json` (a few shots into `images/_smoke/`, which can be deleted afterwards) and `node build.js --fixture` (builds the test document into `pdf/fixture/out/`).

To rebuild every guide from nothing rather than update, run with `full`. The research sheets, briefs and existing guides are still the starting point; a writer rewrites a guide only where the app no longer matches it.

## Before anything else

1. Export the login folder for every capture command: `export KYC_DOCS_AUTH_DIR=$HOME/.config/applyon-kyc-docs/auth`. It holds `accounts.json` (admin and test accounts) and `demo-users.json` (the 12 demo staff). If either is missing, ask the user for the credentials with a private prompt; do not put them in any repo file, task prompt or output.
2. Check the app is up: `docker ps` shows `django`, `react`, `postgres`, `kyc-portal`; `http://localhost:8000/admin/login/` answers 200.
3. Tell the user: the app allows one session per user, so the tool signing in as their admin account ends their own browser session.
4. Check the demo data is present: `docker exec -i django python manage.py shell < docs/kyc/_capture/seed/run_verify.py`. If it is missing or migrations have changed the models, re-run the seed (`run_seed.py`); it is idempotent. If the seed fails against new code, that is a finding: fix the seed scripts (delegated), do not hand-edit data.
5. `cd docs/kyc/_capture && node capture.js accounts` lists 12 staff accounts plus `admin` and `test`.

6. Start the repo's fast app server, which the capture tool uses by default (`http://localhost:8001`). The normal `django` container is one process under the debugger and takes seconds per page; with several writers it times out. The fast server runs 4 worker processes with no debugger and no silk profiler, alongside the normal one:
   ```
   docker compose -f docker-compose.debug.yml --profile fast up -d web-fast
   ```
   See "Fast app server for testing" in the root `README.md`. It does not reload on code changes, so restart it (`docker restart django-fast`) after editing Python. To use the normal server instead, set `KYC_DOCS_APP_URL` and `KYC_DOCS_DJANGO_URL` to `http://localhost:8000`.
7. The broker container must be running (the member portal fails without it). Keep `celery-worker` and `celery-beat` stopped while capturing: the scheduler retries demo screening runs against the paid engine and moves demo records out of the states the guides show.
8. Machine limits: the tool opens at most 4 browsers at once (`KYC_DOCS_MAX_BROWSERS`). On a 24 GB machine do not run more than about 5 writers at a time.

Rules that always apply: no direct sign-ins outside the capture tool; no real email; no real screening runs (each is paid); never touch non-demo records; do not commit unless asked; leave the test account restored (`node capture.js persona --restore`).

## Decide what to update

- `screenshots`: go to "Re-shoot only".
- `full`: every guide, in the wave order below.
- Guide numbers: those guides, plus 13 and README if terms or file names changed.
- Nothing given: find the last commit that touched `docs/kyc/*.md` (`git log -1 --format=%H -- docs/kyc/*.md`), list changed files since then (`git diff --name-only <that>..HEAD` plus uncommitted changes), and match them against the "Which guides a code change affects" table in `docs/kyc-aml/docs-pipeline/GUIDES.md`. Show the user the list of affected guides and why, then proceed.

## Re-shoot only

For each guide: `node capture.js shoot manifests/<guide>.json`. Different guides can run in parallel. Open a sample of the new images and every `*.FAILED.png`. A failed step usually means a label or layout changed, which means the guide's text is stale too: treat that guide as needing an update.

## Update guides (the pipeline)

Orchestrate; delegate the reading and writing to sub-agents and review their work. Run independent guides in parallel.

**Wave 1, research (parallel, read-only).** For each affected area, one researcher re-reads the changed code and updates the matching sheet in `docs/kyc-aml/docs-pipeline/research/` in place: correct what changed, keep `path:line` citations current, update its shot list, differences and open questions. For a small change, give the researcher the diff and ask only for what the diff affects. Researchers do not open a browser or sign in.

**Gate 1.** Read the changed parts of each sheet. Spot-check the highest-impact claims against the code yourself. Add new gaps (places where a screen says one thing and the app does another, or a setting does nothing) to a new dated gap file beside the old one, and mark gaps the code change has closed.

**Wave 1b, demo data (only if needed).** If new screens or states have nothing to show, have one agent extend `seed/` under the same rules as its README (services not raw writes, `docs-demo.example` emails, "Demo" names, synthetic screening, no email leaving the machine), then re-run and verify.

**Wave 2, writers (parallel, one per guide 03 to 12).** Each gets `docs/kyc-aml/docs-pipeline/WRITER-BRIEF.md`, its entry in `docs/kyc-aml/docs-pipeline/GUIDES.md`, its research sheet, and for an update: the existing guide and the list of what changed. An update edits the existing guide and manifest; it does not start again. The writer re-runs its whole manifest at the end so every image is current.

**Gate 2, per guide.**
- Every image referenced exists; every image in the folder is referenced; relative links resolve.
- Open a spread of images: fully loaded, no spinner or error toast, demo records only.
- Pick five claims and check each against the app (`node capture.js snapshot`) or the code.
- No code names, file paths or permission codenames in the text; labels match the app exactly.
- Permission boundaries: for one screen per guide, switch the `test` account through two personas (`node capture.js persona <name>`, list with `--list`) and confirm the guide's "What different users see" matches. Restore afterwards.
- Send a guide back to its writer with specific findings if it fails.

**Wave 3 (after Wave 2 passes).** Guides 01, 02 and 13, then README: they link into and depend on the others. For an update, refresh only the sections the changed guides feed.

**Wave 4, independent check.** One fresh reviewer per guide that changed, following `docs/kyc-aml/docs-pipeline/REVIEW-BRIEF.md`, given the guide and the app but not the research sheet: follow the steps as a new user would and report anything that does not match the screen. Fix what they find.

## Build the PDFs

The Markdown guides are the source; the PDFs are what staff receive. After every update, from `docs/kyc/_capture/pdf/` (run `npm install` once): `node build.js` for everything, or `node build.js 03 08 --combined` for the guides that changed plus the combined file. Pass `--date YYYY-MM-DD` for the cover date. The build must finish with no warnings: a missing image or a link to a section that does not exist means a guide needs fixing, not the builder. Open the cover, the contents page and two inner pages of each rebuilt PDF before reporting.

## Finish

- `node capture.js persona --restore`.
- Report to the user: guides changed, screenshots re-shot, new gaps found, gaps closed, anything left out because it could not be confirmed, and any data-changing action taken.
- The demo data stays in the dev database for next time. Remove it only if asked (`seed/remove_seed.py`; two audit tables keep their rows by design).

## Lessons from the first full run (27 to 28 Nov 2026)

- **Load.** Ten writers capturing at once exhausted memory and the debug server. Keep to about five agents; the capture tool's four-browser cap and the `django-fast` server are what made it workable. The fast server runs without the silk profiler, which slowed every page and caused deadlocks under load.
- **Do not run celery-beat while capturing.** It retried demo screening runs against the paid engine and destroyed the "engine unavailable" demo state. Two demo members (Ilan Petrakis-Lane, Wren Abbott-Kalu) hold fragile screening states: never open Run Screening on them.
- **Never open a past-due demo request's portal link** (Ottilie Brennan-Sato): the app destroys the link on first open.
- **Writers repeat what screens say about themselves.** The independent review (Wave 4) is where real errors were found, above all in reports (33 of 77 figure definitions changed) and permissions. Do not skip it, and tell reviewers not to read the research sheets.
- **A reviewer may skip the on-screen half.** Check each review report for "procedures followed" and "screenshots opened"; if either is thin, send it back for completion.
- **Keep notes true for any deployment.** Reviewers working on the dev machine wrote "no reminders are sent" and "no member is asked for a code", which are facts about this machine. State the rule (a scheduled job; a portal-wide setting) instead.
- **One-off shots.** Guide 09's three import-wizard entries are marked `mutates` (each saves a draft import): exclude them from regeneration.
- **Checks that exist:** `python3 docs/kyc/_capture/check-links.py` (run from `docs/kyc/`) for every link and anchor; `node build.js --report-gaps` in `docs/kyc/_capture/pdf/` for PDF pages with large blank ends.
- **Gap file.** Findings about the app (not the docs) go in a dated `docs/kyc-aml/KYC_GAP_ANALYSIS_*.md`. When a gap is fixed in the app, remove the matching "Known issue" note from the guides and from guide 13's list.
