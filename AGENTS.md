# Harshal's portfolio: rules for coding agents

Live site: https://harshal-portfolio-umber.vercel.app (Vercel deploys from `main`).
Owner: Harshal Bhambhani, AI engineer. The goal of this site is to get shortlisted by recruiters.

## Working rules (from Harshal, always follow)

1. **You may run `git commit` and `git push origin main` for Harshal** once the checks below pass and he has approved
   the change. Keep commit messages short, simple and on point. **Never add "Co-Authored-By" or any AI credit line.**
   Do not create repos.
2. **A push to `main` updates the live site.** Harshal does the final review, so show him the change before pushing.
   Never deploy or publish in any other way.
   One exception, agreed with Harshal on 28 Dec 2026: the daily project sync (CiteClause, Sanwaad, Voice Agent Audit)
   may push its own updates to those three once all checks and the tester pass, then sends a short note.
3. **Ask doubts as multiple-choice questions** (2 to 4 options, recommended one first). Ask before big changes.
4. **No new npm packages and no global installs without asking.**
5. **Explain all work in simple language, every time.** Short sentences, no jargon. Harshal often reads updates on his
   phone, away from the laptop, so say what changed, why, and what is next.
6. **Low-memory laptop.** Run tests with `npx vitest run --maxWorkers=2`. Stop any dev or preview server you start
   (match it by its port). After a rebuild, restart `vite preview`, or it keeps serving the old files.
7. **Show the work visually in every round.** Put a short visual board in the chat: screenshots of the page now, a
   mock-up or before/after of the change, and one or two simple lines on each. Label mock-ups as mock-ups. Harshal
   picks what to improve from it. It must read well on a phone.
8. **Use the small agent team** in `docs/TEAM.md`: product manager and designer debate big choices, the tester checks
   every change. Small fixes skip the debate.
9. **At most 15 commits a day in total, across all of Harshal's projects** (India time). If there is more work,
   hold it and spread the commits over the next days, on their real dates. Until then, show Harshal a local live demo
   of each round. Count first: `bash ~/.claude/commits-today.sh`.

## Honesty rules for the content

- Numbers and claims only from the fact bank (`C:\Users\bhamb\Downloads\Harshal_Resume_Prompt.md`, kept outside this
  public repo), `src/data/projects.js`, or what the site already says. Never invent metrics, users or quotes.
- Degree: Electrical and Electronics Engineering (EEE) with a minor in Computing & Intelligence, BITS Pilani Hyderabad,
  class of 2026. Never write "Computer Science". No CGPA.
- Public email only: bhambhaniharshal@gmail.com. Never put the work email anywhere (a test guards this).
- LLM demo outputs are labelled as replays, not live calls.

## Stack and checks

- Vite 8, React 19 (JSX), react-router 7, plain CSS with tokens in `src/styles/tokens.css`, light/dark via
  `html[data-theme]`. three.js is used only for the 3D desk hero (`src/components/three`).
- Commands: `npm run dev`, `npm run build`, `npx vitest run --maxWorkers=2`, `npm run lint`.
- GitHub runs tests, lint, build and `npm audit` on every push to `main` (`.github/workflows/checks.yml`), then
  `scripts/smoke.mjs` checks the live site. Vercel does not wait for it, so still run the checks before pushing.
- `src/lib/siteFiles.js` writes `robots.txt`, `sitemap.xml` and `llms.txt` at build time from the project list.
- Before a push, run `node scripts/check-readmes.mjs`: it checks the site numbers against the GitHub READMEs.
  It also lists commits made in CiteClause, Sanwaad and Voice Agent Audit since the last sync. Bring the pages in line
  with them (only what their GitHub `main` publishes), then move `readmeSynced` in `src/data/readmeNumbers.js` forward.
- **Every change must pass the tests, lint and build before you commit.**
- `src/styles/designRules.test.js` enforces the design rules. Key ones: hex colours only in `tokens.css`; no looping
  (`infinite`) animations; heading weight 500; no uppercase tracked labels; nav is solid, not glass; hover never
  lifts buttons; every animation is off under `prefers-reduced-motion`. It also scans `src/demos` and has a legacy
  allowlist there that should only shrink.
- Some files (e.g. `src/data/projects.js`) use CRLF line endings. Keep them as they are.
- Specs and history are in `docs/` (`UPGRADE_SPEC.md`, `MOTION_LIBRARY.md`, `QA.md`, `SPEC.md`).

## Current state (28 Dec 2026)

Pages: Home (`/`, short: hero, jobs in brief, four flagships), `/projects` (picture grid with
topic tabs from `src/data/topics.js`), `/experience` (with skills), `/about`, plus a
demo and a system design page per project. The list lives in `src/lib/pages.js`, which also redirects old `/#section`
links. `node scripts/shot.mjs` takes screenshots.

Done and pushed:
- 3D desk hero with a still image for phones and slow laptops.
- Flagship demos open on a replay, with agent call rows and small state motion.
- Stoop-inspired feel: springy presses, floating solid nav pill, smoother reveals, tighter headings.
- Phones only (640 px and under): "Try my work here" on Home, small working cards (`TryHere.jsx`, `TryCards.jsx`).
  Harshal wants the laptop version left as it is. Ideas came from expokit.in.
- A hand-drawn SVG ginger kitten (`src/components/motion/Kitten.jsx`, `kitten.css`, `src/lib/kitten.js`) follows
  the pointer on every page. It walks, sits, sleeps and can be petted, and the footer has a "Hide the kitten" switch.
- Lifelike moving project pictures (`src/covers`, shared materials in `Frame.jsx`). `src/lib/motion/clock.js` moves only
  the ones on screen, 20 times a second; keep blur filters out of them, they are slow.
- Experience page: each job shows work blocks, six for OTO, three and two for the older jobs (`WorkBlocks.jsx`, the
  `work` list in `ExperienceSection.jsx`),
  each with a moving picture from `src/covers/work` (no lettering; words and numbers are real text below). Two blocks
  per row on laptops (three when a job has exactly three), one on phones; shared drawing parts are in `src/covers/work/parts.jsx`. Facts
  come from the fact bank and Harshal's OTO work record (kept outside the repo). Never name lenders or colleagues,
  never claim money recovered or the whole agent.
- Cricket AI (`src/demos/cricket-ai`): a blind replay of saved model output. Its repo is not public, so its numbers sit in
  `projectNotes` (`readmeNumbers.js`). Projects page only, play money in one line, no betting words in the demo.
- New one-page résumé PDF (`public/resume.pdf`), built from the fact bank.
- Removed: the metric grains animation and the "Say hello" marquee.

Open items (ask Harshal before starting any of them):
- Permission to name the 5 lenders on the voice-agent project.
- Add companies to `src/data/companies.js` (for `/hi/:company` links).
- Record demo videos (`docs/DEMO_VIDEO_PLAN.md`).
- After the next deploy, check the share preview with LinkedIn Post Inspector.
- Optional: another recruiter scoring round.
