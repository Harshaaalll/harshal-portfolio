# Harshal Bhambhani portfolio: build spec

Owner: Harshal. Lead/PM: Claude (main session). Every agent reads this file first.

## 1. Goal
A portfolio hosted on Vercel, modelled on the layout and interaction style of https://pratyaksh-agents.vercel.app/ (reference), with Harshal's own content, and a live demo for every project.
Copy the reference's **structure, rhythm and interaction patterns**. Never copy its text, images, code or branding.

## 2. Hard rules
1. **Numbers only from `src/data/projects.js`** (which quotes the fact bank; the old portfolio is also an approved source, see `docs/SYSTEM_DESIGN_SPEC.md` §5). No other number, percentage, count or claim about results anywhere: not in covers, demos, system-design pages or copy. A demo may show numbers it computes live from its own sample data (e.g. a BM25 score), labelled as such.
2. **No API keys, no paid services, no secrets.** Everything runs in the browser on Vercel's static hosting.
3. **Honest demo modes.** Each demo shows a mode badge: "Runs in your browser", "Mixed: live checks + prepared outputs", or "Replay". Anything not computed live is labelled where it appears ("Prepared output", "Replay of a recorded run"). A rule-based stand-in for a trained model says so ("Rule-based stand-in for the fine-tuned DistilBERT").
4. **Fictional or public sample data only.** No OTO Capital, Standard Chartered or DG Liger data. Work projects (`origin: 'work'`) say "Re-created on public/fictional data; the original ran on internal data."
5. **No CGPA, no school marks, no vanity counters** ("19 projects", "13+ models").
6. **Accessibility:** keyboard reachable, visible focus, contrast ≥ 4.5:1 for body text, `prefers-reduced-motion` honoured, alt text on images, `aria-hidden` on decorative SVG.
7. **No new runtime dependency without the lead's OK**, except those pre-approved in §7.
8. Agents never run `git commit`, `git push`, `vercel` deploy, or create repos.

## 3. Design system (match the reference's feel)
- Light editorial default, dark mode via a two-segment toggle in the nav ("Light" / "Dark"), saved in localStorage (try/catch), default = system preference. Theme on `<html data-theme>`.
- Font: Inter variable (self-hosted via `@fontsource-variable/inter`), JetBrains Mono variable (self-hosted via `@fontsource-variable/jetbrains-mono`, token `--font-mono`) for numbers (KPIs, metric chips) and the terminal, falling back to `ui-monospace, 'Cascadia Code', Menlo, Consolas, monospace`.
- Tokens in `src/styles/tokens.css`, everything else uses tokens:
  - Light: bg `#f4f7f8`, surface `#ffffff`, text `#0f1f24`, muted `#4b5d63`, border `#dbe4e7`, accent `#0e6b5c` (deep green), accent-soft `#e3f1ed`.
  - Dark: bg `#0f1418`, surface `#161d22`, text `#e8eef0`, muted `#9fb0b6`, border `#26323a`, accent `#7fd1bd`, accent-soft `#16302b`.
  - Project accent stripes (card top border + cover palette): teal `#0e8a76`, violet `#6d5bd0`, amber `#c9862b`, blue `#2f6fbf`, rose `#c2546f`.
  - Radius 14px cards, 999px pills. Shadow soft: `0 1px 2px rgb(0 0 0 / .04), 0 8px 24px rgb(0 0 0 / .06)`.
- Type: hero h1 clamp(2.4rem, 5vw, 4rem) weight 750, tight tracking -0.03em; section h2 2.2rem; eyebrow 0.72rem uppercase tracked 0.14em in accent; body 1rem/1.6.
- Motion: reveal-on-scroll (fade + 12px rise, 500ms, IntersectionObserver, once); hover lift on cards (translateY(-2px) + shadow); skill chips drift slowly (CSS keyframes, paused on hover); terminal card types its lines once on load; covers animate subtly (SVG/CSS). All disabled under `prefers-reduced-motion`.

## 4. Site structure
- `/` Home:
  1. Nav: "Harshal" wordmark · Projects · Skills · About · Résumé ↗ · Light/Dark toggle.
  2. Hero: eyebrow "AI ENGINEER · VOICE & LLM AGENTS", two-line headline (Harshal's own words, e.g. "From a policy document. / To an agent that follows it."), one sentence, buttons "Explore projects ↓" (primary) and "GitHub ↗", "LinkedIn ↗". Right side: `profile.card` terminal card (Name, Education: BITS Pilani Hyderabad, Role: AI Engineer at OTO Capital, Focus: voice and LLM agents for regulated finance, Method: build → evaluate → ship) with a footer line counting live demos from data (`N live demos · M building`), computed from `projects.js` status, never typed.
  3. Projects: heading + filter tabs **All · 2026 · 2025 · 2024 · Live · Building**. Cards in the reference style: left = category eyebrow, status pill (● Live / Building / Upcoming), title, role line, summary, tag chips, metric chips (from `metrics`), links "Launch demo ↗", "System design ↗", "Code ↗" (if repo). Right = animated cover (`src/covers/<slug>.jsx`). Top border in the project accent. Cards grouped by year with a year divider.
  4. Skills: dark green panel (both themes), chips drifting, filter tabs (All · Agents & RAG · Voice & speech · Evals · Data & ML · Engineering); clicking a chip shows a side card naming which projects use it, with links.
  5. About the engineer: name, one-line positioning, short paragraphs (current role at OTO Capital, Standard Chartered internship, BITS Pilani Hyderabad EEE 2026), "View résumé ↗", LinkedIn, phone, email.
  6. Footer: "Harshal / Projects", Back to top ↑.
- `/projects/:slug` Demo page (see §5).
- `/projects/:slug/system-design` System design page (see §6).

## 5. Demo contract (every project except `upcoming`)
Folder `src/demos/<slug>/` with `index.jsx` default-exporting `{ meta, Demo, design }`:
- `meta`: `{ slug, steps: [{ title, body }] }` 3–4 steps, the "how to use it" walkthrough shown at the top as a numbered stepper (Import → Investigate → Review → Export style).
- `Demo`: React component rendered inside the shared `DemoLayout` (header with project title, mode badge, "System design ↗", "Code ↗", "← All projects", theme toggle). Must include: at least one **sample case** button so a visitor can try it in one click, a live interactive core, a clear result view, and a "What just happened" panel explaining each step.
- `design`: data for the System design page (§6).
- Registration is automatic: `src/demos/registry.js` uses `import.meta.glob('./*/index.jsx')` and lazy-loads each. Builders never edit shared files; they only add their folder (and `src/covers/<slug>.jsx` for the Designer).
- Status: the registry marks a project live when its demo folder exists; the card pill reads from that, so shipping a demo = adding its folder.
- Size: keep each demo's own JS under ~150 KB gzipped (lazy-loaded). Large assets (OCR worker, WASM) load only on demand inside the demo.

## 6. System design page (shared component `SystemDesign`)
**Superseded by `docs/SYSTEM_DESIGN_SPEC.md`** (page order, full schema, KPIs, flowchart porting, checklist). The original text is kept below for history.
`design` = `{ headline, intro, swimlanes: { lanes: [..], nodes: [{id, lane, title, sub}], edges: [{from, to, label}] }, sequence: [{from, to, label}], dataModel: [{ entity, fields: [..] }], decisions: [{ title, body }] }`.
Rendered as tabs **Swimlanes · Sequence · Data model** (SVG drawn by the shared component), plus "Design decisions" cards. Content describes the **original project's real architecture** (from the old portfolio write-ups at `C:\Users\bhamb\Desktop\work\portfolio-src\portfolio.html`) and, separately, "How this demo differs" (what runs in the browser).

## 7. Pre-approved dependencies
react, react-dom, react-router-dom, @fontsource-variable/inter, @fontsource-variable/jetbrains-mono, vite, @vitejs/plugin-react, vitest, oxlint. Demos may additionally use, lazy-loaded only: `tesseract.js` (OCR demo), `sql.js` (StemCells demo). Anything else: ask the lead.

## 8. Team and file ownership
| Agent | Owns |
|---|---|
| Lead / PM (main session) | `docs/`, `src/data/`, `package.json`, final integration, user questions |
| Shell builder | `src/App.jsx`, `src/main.jsx`, `index.html`, `src/styles/`, `src/components/`, `src/pages/`, `src/demos/registry.js`, `src/lib/` |
| Designer | `src/covers/` (one animated SVG cover component per slug + `index.js` map), `public/og.png` not required |
| Demo builders (one per year) | `src/demos/<slug>/` for their year's slugs only |
| QA | `src/**/*.test.js`, `docs/QA.md`; reports issues, fixes only test files |

## 9. Definition of done (per demo)
`npm run build` passes · demo route renders with no console errors · sample case works end to end · steps stepper present · mode badge present and truthful · system design page renders all three tabs · keyboard usable · both themes readable · no numbers outside `projects.js` or live computation.
