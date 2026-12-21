# Upgrade spec: shortlisting pass (designer, motion, reel)

Status: build spec for 3 parallel lanes. The judge wrote it after a 3-way debate between a recruiter, a product designer and a staff engineer.
Goal: a recruiter with 30 to 90 seconds sees who Harshal is, his best proof with a checkable result, and can reach a demo, the résumé and his email in one click from anywhere. The site should also be memorable and should not read as AI-generated.

Read before building: `docs/SPEC.md` (hard rules, §2.5 no vanity counters), `docs/SYSTEM_DESIGN_SPEC.md`, `src/data/projects.js` header (honesty rule).

---

## 0. Hard rules (all lanes, no exceptions)

1. **Honesty.** Every number shown comes from `src/data/projects.js` (`metrics` / `kpis`), `src/data/oldPortfolio.js`, or the fact bank `C:\Users\bhamb\Downloads\Harshal_Resume_Prompt.md`. New UI reads numbers **by reference** from `projects.js` and never retypes them. No invented clients, employers, testimonials, dates or "live" telemetry. No CGPA. Never write "Computer Science" (the degree is EEE with a minor in Computing & Intelligence). LLM output in any demo or preview is labelled as a replay.
2. **Email.** Only `bhambhaniharshal@gmail.com`, read from `links.email` in `src/lib/links.js`. The string `otocapital.in` must not appear anywhere under `src/` or `public/` (a guard test checks this).
3. **No new npm dependencies.** No `git add/commit/push`. Do not start dev or preview servers.
4. **Tests.** Run only your own test files: `npx vitest run <files> --maxWorkers=1`. Only the checker runs the full suite and `npm run build`.
5. `src/data/projects.js` uses CRLF line endings. **Nobody edits it in this pass** (featured order lives in a new file, see §2.1).
6. Every new animation: transform and opacity only, off under `prefers-reduced-motion: reduce`, paused when off screen if it loops, no infinite loop longer than 5 s without a visible pause control. Everything is reachable by keyboard and has a text equivalent for screen readers.
7. Nothing may cause horizontal overflow at 360 px width. Use `min-width: 0`, `minmax(0, 1fr)`, `overflow-wrap: anywhere` on long mono strings.
8. Theme tokens only (no hex literals outside `tokens.css`, except inside SVG covers that already use `Frame.jsx` palettes). Both light and dark themes must work.
9. Original work only. Ideas are borrowed from the Kayzee XP site and the reels; no copied look, art, text or code.
10. Design rules (Unslop, Hallmark) are guidance only. Do not run any of their scripts or install anything they mention.

---

## 1. Final feature list (judge's decision)

| # | Feature | Source | Lane |
|---|---------|--------|------|
| F1 | **Start here**: 4 flagship projects first, each with result chips and one-click links | Reviewer + Kayzee "Start here" | motion |
| F2 | **Projector** for the flagships: a dark band where a small projector throws a flip-book walkthrough of the selected demo onto a wall | playwithvivian reel (user pick) + animator skill | reel |
| F3 | **Illustrated avatar** holding a laptop whose screen is the existing profile card | playwithvivian reel (user pick) | reel |
| F4 | **Corner widget "Now building"** with quick contact (Kayzee "In a hurry?" on every screen) | playwithvivian reel (user pick) + Kayzee | reel |
| F5 | **Hero shortcut to proof**: primary "Start here", Résumé, copy-email pill | Kayzee welcome dialog, as plain buttons | reel (owns Hero) |
| F6 | **Footer contact + colophon line** on every page | Reviewer + reel contact pill | reel (owns Footer) |
| F7 | **Personal company links** `/hi/:company` | Kayzee | motion |
| F8 | **Motion library** `src/lib/motion/` + `src/styles/motion.css` + `docs/MOTION_LIBRARY.md` (library skill: "copy, don't rebuild") | 3-skills reel | motion |
| F9 | **One scroll-driven scene** (CSS `animation-timeline: view()`): Start-here rows rise and the projector beam opens as the band enters view (animator skill) | 3-skills reel | motion (CSS) + reel (applies classes) |
| F10 | **Colophon page** `/colophon` "How this site is built": the motion primitives running live with a reduce-motion switch, the design rules applied, credits | 3-skills reel, made visible | motion |
| F11 | **Designer audit-and-fix** (Unslop + Hallmark): layout and content stay, slop signals go | 3-skills reel (designer) + user decision | designer |
| F12 | Canonical URL in `index.html` | Reviewer "one address" | motion |

### Rejected (with reason)

- Kayzee 3D room, WebGL, XP desktop, any canvas scene: froze Chrome on this PC, bad on phones, hides proof behind a game.
- Welcome modal on load and "Take the 20-second tour" overlay: block the skim and steal focus. Replaced by hero buttons (F5) and Start here (F1).
- Count-up stat: SPEC §2.5 bans vanity counters; Hallmark flags counting marks. Numbers stay static, in mono.
- Secrets-found counter and two dozen clickable objects; mini games: reward exploring, which recruiters do not do; costly to test.
- Synthesised UI sounds: no shortlisting value, extra accessibility surface.
- A separate one-page "In a hurry?" site: two versions drift. Home becomes the fast page via F1 + F4.
- `?open=resume` / `?open=project:<slug>`: `/resume.pdf` and `/projects/:slug` already are deep links.
- Big animated wordmark, endless footer marquee: decoration that pushes proof down; marquee fails reduced-motion and WCAG 2.2.2.
- Draggable or swipeable work strip: a carousel; hides work off screen; overflow risk at 360 px; weak for keyboard.
- Music widget as in the reel: replaced by "Now building" (F4).
- Mixed-style bio with stickers, italic words in headings: reads as decoration; Hallmark forbids an italic word inside a roman heading. The existing highlighter `Mark` stays the one playful type device.
- Parallax, mouse parallax, scroll-jacking, pinned scroll sections: both rule sets ban them; jank on low-end laptops. One CSS scroll scene only (F9).
- A fake or AI-generated "demo video": dishonest. The projector has an empty `video` slot for a real recording later.
- Astryx, 21st Dev Magic, Hairline: no new dependencies; do not fit a plain-CSS site.
- Cutting or collapsing the 21-project list: the user chose "keep layout and content". Start here gives the skim path instead (see user decision D2).

---

## 2. Feature specs

### F1. Start here (lane: motion)

**Where.** New `src/components/motion/StartHere.jsx` + `src/components/motion/StartHere.css`. Mounted by motion in `src/pages/Home.jsx` between `<Hero />` and `<ProjectsSection />`.

**Data.** New `src/data/featured.js` (motion), no edits to `projects.js`:

```js
// Flagship order and which existing metrics to show. Values are read from projects.js by index; never retyped.
export const featured = [
  { slug: 'sanwaad', metrics: [1, 2, 0] },          // 15/15 trajectory scenarios passed, 0 safety violations, 472 tests
  { slug: 'regrag', metrics: [0, 1] },              // 0.92 recall@5 on 26 RBI KYC questions, 6 RAG designs compared
  { slug: 'voice-agent-audit', metrics: [1, 0] },   // 119/120 correct actions, 43.5% fewer prompt tokens
  { slug: 'negotiation-gate', metrics: [1, 2] },    // 49 live-call defects fixed, 10 languages
]
export const featuredProjects = () => featured.map(({ slug, metrics }) => { /* look up projectBySlug[slug], pick p.metrics[i] */ })
```
(Comments are illustrative; the code must resolve values at runtime.)

**Behaviour.**
- `<section id="start" aria-labelledby="start-h">`, heading `Start here` (h2), one muted sentence: "Four projects to try first. Each opens as a working demo with its system design."
- Layout: on wide screens a two-column band: left an ordered list `<ol>` of 4 rows, right the projector stage (F2). The stage is rendered through a render prop so StartHere never imports reel code: `<StartHere stage={(slug) => <Projector slug={slug} />} />` (`stage` optional; when absent nothing renders in the right column).
- Each row: project title (h3), `p.role` (no summary rewrite), and, for `origin === 'work'`, the existing ProjectCard note verbatim: "Re-created on public/fictional data; the original ran on internal data." Result chips: `<strong class="metric-value">{value}</strong> {label}` in mono, from `featured.metrics`.
- Row actions: a "Preview" toggle button (`aria-pressed`, `aria-controls="projector-stage"`) that sets the selected slug; links "Run the demo" (internal, `/projects/:slug`, no arrow), "System design" (internal), "Open live app" (external, only if `p.liveApp`, `↗` + sr-only "(opens in a new tab)"), "Code" (external, only if `p.repo`). Only "Run the demo" is a filled button; the rest are text links (Hallmark: one filled primary per group).
- Default selection: `sanwaad`. Selecting changes only the projector; it never navigates.
- The row list carries class `m-stagger` and each row `m-scroll-rise` (F9).

**A11y / reduced motion.** Real list semantics, buttons for selection, links for navigation. No motion under reduced motion; content visible by default with no JS (no `opacity: 0` waiting for an observer).

**Mobile.** Below 900 px: single column, list first, projector after the list. At 360 px chips wrap, action links wrap, no fixed widths.

**Tests** (`src/components/motion/StartHere.test.jsx`):
- renders 4 rows in order sanwaad, regrag, voice-agent-audit, negotiation-gate;
- every chip value and label equals `projects.js` metrics at the configured index (no retyped numbers);
- section id is `start`; exactly one `aria-pressed="true"`; the stage render prop receives the selected slug (pass a dummy `stage`);
- internal links have no `↗`; every `target="_blank"` link has the sr-only new-tab text;
- no `otocapital` in output.

### F2. Projector (lane: reel)

**Where.** New `src/components/reel/Projector.jsx`, `src/components/reel/projector.css`, `src/data/reel/projectorSteps.js`. Mounted by motion through StartHere's `stage` prop in `Home.jsx`: `<Projector slug={slug} />`.

**Contract.** `export default function Projector({ slug })`. Root element: `<figure id="projector-stage" className="projector m-scroll-rise" aria-label="Walkthrough preview of {title}">`. Reads the project from `projectBySlug` (`src/data/projects.js`, read only) and the cover from `src/covers/index.js` (already in the main bundle). **Never import `src/demos/*`** on the home page (that would pull demo bundles in).

**Data.** `projectorSteps.js` holds, for the 4 flagship slugs, the demo's `meta.steps` titles and bodies copied word for word from `src/demos/<slug>/index.jsx`, plus an optional `video: null` field (`{ src, poster, captions }` later). No other text.

**Behaviour.**
- A dark "room" band using tokens `--room-bg`, `--room-text`, `--room-muted` (designer adds them; use `var(--room-bg, var(--term-bg))` fallbacks so reel can ship first).
- A small flat SVG projector (inline, decorative, `aria-hidden`) on the left; its beam is one clip-path trapezoid filled with a single-hue low-alpha token `--beam` (fallback `color-mix(in srgb, var(--room-text) 10%, transparent)`). No blur, no filter, no glow, no hue gradient.
- The "wall" screen (aspect-ratio 16 / 10, `width: 100%`, `min-width: 0`) shows frame 0 = the project's animated cover, then frames 1..n = one step each: step number (mono), step title, step body. Flip-book transition: 220 ms opacity + 8 px translate (library `--dur-short`, `--ease`).
- Auto-advance every 3 s using `usePausableLoop` from `src/lib/motion/` (motion lane). Pauses when off screen (`useInView`), on hover, on focus within, and when the user presses Pause. Stops after one full pass and rests on the last frame, which shows result chips and a filled button "Run the demo".
  - The chips are `p.metrics.slice(0, 2)` read from `projects.js` (reel does not import motion's `featured.js`). Values come only from projects.js.
- Controls under the screen: Previous, Pause/Play (`aria-pressed`), Next, and a step indicator "Step 2 of 4" (text, mono).
- Caption (always visible) by `p.demoMode`: `browser` → "Walkthrough of the demo steps. The demo runs in your browser."; `mixed` → "Walkthrough of the demo steps. Model output in the demo is a labelled replay."; `replay` → "Walkthrough of a recorded run (replay)." It must never look like a screen recording.
- Changing `slug` resets to frame 0 and restarts the single pass (unless the user paused).
- Video slot: if `video` is set, render `<video controls preload="none" poster>` with a `<track kind="captions">`, no autoplay, muted by default. No video ships now.

**A11y.** Step text is real DOM text. The auto-advancing text is NOT in an `aria-live` region (it would announce every 3 s); a separate visually hidden `role="status"` announces the step only after a manual Prev/Next. All controls are buttons with names. Focus order: controls, then "Run the demo".

**Reduced motion.** No auto-advance, no beam animation, no transition; Prev/Next still work. Under reduced motion the screen starts on step 1 (not the animated cover).

**Mobile.** Below 900 px the projector stacks above the screen and the beam is hidden (`display: none`); the screen is full width. At 360 px controls wrap; nothing overflows.

**Performance.** One running loop at a time; transform/opacity only; no canvas, WebGL or video file.

**Tests** (`src/components/reel/Projector.test.jsx`):
- `projectorSteps.js` titles and bodies equal each demo's `meta.steps` (the test may import `src/demos/<slug>/index.jsx`; the component may not);
- `Projector.jsx` source contains no `demos/` import (read file text);
- renders cover frame, controls with accessible names, caption text by `demoMode`;
- the last frame's chips equal `projects.js` metrics; "Run the demo" links to `/projects/<slug>`;
- under a mocked reduced-motion `matchMedia`, no timer is started.

### F3. Illustrated avatar (lane: reel)

**Where.** New `src/components/reel/Avatar.jsx` + `src/components/reel/avatar.css`. Used inside `src/components/Hero.jsx` (reel owns) in the hero's right column, wrapping `TerminalCard` (reel owns).

**Behaviour.**
- Original, flat, geometric inline SVG: upper body in a cap, holding an open laptop. 3 to 4 token colours (`--text`/ink, `--surface`/paper, `--accent` for cap and laptop lid); `currentColor` and CSS vars only, works in both themes. No skin-tone fills, no facial features beyond at most two dots for eyes; no gradients; under ~6 KB inline.
- The laptop screen **is** the profile card: `TerminalCard` renders as HTML positioned over the SVG screen area (not text inside SVG, no foreignObject). Remove the three `.tdot` window dots and the "profile.card" title bar; keep `$ cat profile.card` as the first line. Keep `className="terminal"` on the screen element (the mono-font rule in `global.css` and `Motion.test.jsx` target `.terminal`). Screen text min 13 px, `white-space: pre-wrap`.
- `TerminalCard` footer: replace the pulsing dot and middle dot with plain text: "{live} live demos, {building} building" (counts computed as today from the registry).
- Caret: stops after typing finishes (`animation-iteration-count: 5` in `avatar.css`), never blinks forever.
- Accessible name: the SVG is `role="img"` with `aria-label="Illustration of Harshal at a laptop (not a likeness)"`; the existing sr-only `<dl>` stays the text equivalent of the screen.
- Motion: one settle on load as part of the existing hero-line stagger (it is the `--i: 5` hero line). No idle loop, no blinking.

**Mobile.** Below 900 px the avatar stacks under the hero text, max width 300 px, explicit `aspect-ratio` to avoid layout shift. Below 600 px the full figure is hidden; the profile card shows alone (as today, without window dots) and a 48 px cap badge (`<Avatar variant="badge" />`, decorative, `aria-hidden`) sits beside the role line. Hero height on phones must not grow more than the current terminal card.

**Tests** (`src/components/reel/Avatar.test.jsx`): renders `role="img"` with the "not a likeness" label; no hex literals in `Avatar.jsx` / `avatar.css`; `TerminalCard` output has no `tdot` and no `pill-live-dot`; SVG markup under 6 KB.

### F4. Corner widget "Now building" (lane: reel)

**Where.** New `src/components/reel/NowBuilding.jsx` + `src/components/reel/now-building.css`. Contract: `export default function NowBuilding({ variant = 'home' })` with `variant: 'home' | 'demo'`. Mounted by motion in `Home.jsx` after `<Footer />` as `<NowBuilding variant="home" />`; mounted by reel in `src/pages/DemoPage.jsx` as `<NowBuilding variant="demo" />`.

**Data.** "Now building" project = the first project in `projects.js` order whose `dates` contains `present` and whose `statusOf(p) !== 'upcoming'` (today: RegRAG). Its text comes from `p.title` and `p.summary` (first sentence). If none matches, the widget renders nothing. No dates, percentages or "updated x min ago" are invented.

**Behaviour.**
- Collapsed: a 44 px tall pill button, bottom-right, `position: fixed`, inset `max(1rem, env(safe-area-inset-bottom))`, z-index 60 (scale: nav 50, widget 60, skip-link 100, command palette 200). Text: "Now building: RegRAG" in mono. Static, no pulsing dot. At 360 px it collapses to "Now building" only if the full label would exceed 60% of the viewport width.
- On `variant="home"` it appears only after the hero leaves the viewport (`useInView` on `#hero-h`'s section from `src/lib/motion/`; no scroll listener). On `variant="demo"` it is always shown collapsed.
- Expanded (button `aria-expanded`, panel `role="dialog"` non-modal with `aria-labelledby`): one line "What I'm building now" + first sentence of the summary; links: "Run the demo" (`/projects/<slug>`), "System design", "Start here" (`/#start`), "Résumé (PDF)" (`links.resume`, new tab, sr-only text), `<CopyEmail />`, LinkedIn, GitHub, and a "Hide" button.
- Esc closes and returns focus to the pill. Clicking outside closes. "Hide" removes the widget for the session (`sessionStorage['hb-nowbuilding-hidden']='1'`, in try/catch).
- Hidden while the command palette is open (`usePaletteOpen()` from `src/lib/palette.js`, read only).
- Footer gets enough bottom padding that the pill never covers "Back to top" (reel owns Footer; add `padding-bottom` in `now-building.css` via `.footer` override scoped to `body:has(.now-building)`; or simpler, a class on the footer).

**Reduced motion.** Open/close is instant; otherwise a 220 ms opacity + scale(0.98→1) open.

**Tests** (`src/components/reel/NowBuilding.test.jsx`): picks RegRAG from data (and nothing when no project has `present`); no pulsing/animation-infinite in its CSS; panel contains résumé, email copy, LinkedIn, GitHub; contains `bhambhaniharshal@gmail.com` and never `otocapital`; collapsed button has `aria-expanded="false"`.

### F5. Hero shortcut to proof (lane: reel, in `Hero.jsx`)

- Replace the eyebrow `AI Engineer · Voice & LLM agents` with a plain muted line `<p className="hero-role hero-line" style={line(0)}>AI engineer building voice and LLM agents for regulated finance</p>` (no uppercase, no middle dot).
- h1, the sub sentence and both `Mark`s stay exactly as they are (Motion.test checks them).
- `.hero-line` order stays `--i` 0,1,2,3,4,5 (role, h1 line 1, h1 line 2, sub, actions, avatar).
- Actions: primary `<a className="btn btn-primary" href="#start">Start here</a>` (no arrow glyph), secondary `<a className="btn" href={links.resume} target="_blank" rel="noopener noreferrer">Résumé (PDF)<span className="sr-only"> (opens in a new tab)</span></a>`, then `<CopyEmail />`. GitHub and LinkedIn move to the footer and the widget.
- If the user later lands on `/hi/:company`, nothing in Hero changes; the greeting is rendered by motion above the hero (F7).

**CopyEmail** (new `src/components/reel/CopyEmail.jsx`, reel): `export default function CopyEmail({ compact = false })`. Renders a mailto link showing `links.email` plus a "Copy" button. Copy uses `navigator.clipboard.writeText` in try/catch; on success a polite `role="status"` says "Copied" for 2 s; on failure nothing is announced and the mailto link remains the fallback. Styled as a pill (status-like control, allowed). Tests in `src/components/reel/CopyEmail.test.jsx`.

**Hero tests** (reel adds `src/components/reel/Hero.test.jsx`; do not edit `Motion.test.jsx`): no `.eyebrow`, no `·` in hero text, first action links to `#start`, résumé link present with new-tab text, email present, GitHub/LinkedIn not in hero.

### F6. Footer contact + colophon (lane: reel, in `Footer.jsx`)

- Footer is shared by Home, demo pages, system design pages and 404, so contact is reachable everywhere.
- Row 1 (quiet text links in body type, not buttons): `<CopyEmail compact />`, LinkedIn ↗, GitHub ↗, Résumé (PDF) ↗; each external link with sr-only new-tab text.
- Row 2: the existing "Harshal / Projects" links and "Back to top".
- Row 3, one muted line: "Built with an anti-slop design audit, one shared motion library and one scroll scene. Demos run in your browser where they can." followed by `<Link to="/colophon">How this site is built</Link>`. (The `/colophon` route is added by motion.)
- Wraps at 360 px; no fixed widths.
- Tests in `src/components/reel/Footer.test.jsx`: links present, colophon link `/colophon`, no `otocapital`.

### F7. Personal company links `/hi/:company` (lane: motion)

- `src/App.jsx`: add `<Route path="/hi/:company" element={<Home />} />`. `vercel.json` already rewrites every path to the SPA; no deploy change. (GitHub Pages copy: not covered; out of scope.)
- New `src/lib/company.js`: `export function companyName(raw)`: `decodeURIComponent` in try/catch, replace `-`/`_` with space, keep only `[A-Za-z0-9 &.\-]`, collapse spaces, trim, length 1 to 40 else `null`, title-case each word (keep all-caps words of 2 to 4 letters as is, e.g. "IBM").
- New `src/components/motion/CompanyNote.jsx`: rendered by `Home.jsx` (motion) inside `<main>` above `<Hero />` only when `companyName(useParams().company)` is non-null. Text (React text, no HTML): "Hi {Company} team, thanks for stopping by. The four projects under Start here are the fastest way in, and the résumé is one click away." with links to `#start` and `links.resume`. Dismiss button (sessionStorage). Paper-note look using tokens; no logos, no "trusted by", nothing implying the company endorsed or contacted him.
- `document.title` stays the normal title. `index.html` gets `<link rel="canonical">` to the canonical root (F12), so `/hi/*` variants are not separate pages. Add `<meta name="robots" content="noindex">` dynamically only on `/hi/*` (set in an effect, removed on unmount).
- Palette: add item "Copy a company link" only if trivial; default: skip.
- Tests `src/lib/company.test.js`: sanitiser cases (`rapidflare`→`Rapidflare`, `open-ai`→`Open Ai`, `IBM`→`IBM`, `<script>`→ `Script` or null, 41+ chars → null, `%E0%A4` malformed → null); `src/components/motion/CompanyNote.test.jsx` renders the greeting and escapes text.

### F8. Motion library (lane: motion)

New folder `src/lib/motion/`:
- `index.js` re-exports everything below.
- `reduced.js`: `prefersReducedMotion`, `useReducedMotion` (moved from `src/lib/motion.js`).
- `reveal.js`: `useReveal` (moved; behaviour unchanged).
- `inView.js`: `useInView(ref, { rootMargin, threshold, once })` → boolean; SSR-safe; returns `true` when IntersectionObserver is missing.
- `loop.js`: `usePausableLoop({ steps, interval, running })` → `{ index, setIndex, playing, setPlaying, next, prev }`; stops after one pass unless `loop: true`; never runs under reduced motion; cleans its timer.
- `stagger.js`: `stagger(i, base = 60)` → `{ '--i': i, '--stagger': base + 'ms' }` style helper.
- `src/lib/motion.js` stays as a one-line compatibility re-export (`export * from './motion/index.js'`) so existing imports keep working.

New `src/styles/motion.css` (imported once in `src/main.jsx` after `home.css`), with a comment block at the top documenting each primitive:
- `.m-rise` (one-shot fade + 12 px rise, used with `.reveal`), `.m-stagger > *` (delay `calc(var(--i) * var(--stagger, 60ms))`), `.m-scroll-rise` (F9), `.m-flip-enter` (projector frame enter).
- Duration tokens used: `--dur-micro` 120 ms, `--dur-short` 220 ms, `--dur-long` 420 ms, `--ease` (designer adds them to `tokens.css`; motion.css uses `var(--dur-short, 220ms)` fallbacks).
- All primitives are inside `@media (prefers-reduced-motion: no-preference)`; outside it they are plain visible.

New `docs/MOTION_LIBRARY.md`: each primitive, when to use it, its reduced-motion behaviour, and the rule "one scroll scene per page; no parallax; no infinite loops without pause".

Tests `src/lib/motion/motion.test.js`: `usePausableLoop` advances, pauses, stops after one pass, never starts under reduced motion (fake timers + mocked matchMedia); `useInView` returns true without IntersectionObserver; `motion.css` has every animation inside a reduced-motion-safe block and no `infinite`.

### F9. One scroll-driven scene (lanes: motion writes CSS, reel and motion apply classes)

- In `motion.css`, inside `@supports (animation-timeline: view())` and `@media (prefers-reduced-motion: no-preference)`:
  - `.m-scroll-rise { animation: m-rise linear both; animation-timeline: view(); animation-range: entry 0% entry 60%; }` (keyframes: opacity 0.35 → 1 and translateY 16px → 0; never start at opacity 0, so content is never invisible).
  - `.projector .projector-beam { animation: m-beam linear both; animation-timeline: view(); animation-range: entry 10% cover 40%; }` with `m-beam` scaling the beam from `scaleX(0.6)` + opacity .3 to 1. (Motion owns this rule; reel must name its beam element `projector-beam`.)
- Without support (Firefox) everything is in its final state. No JS scroll listener anywhere.
- This is the site's only scroll-linked motion.

### F10. Colophon page `/colophon` (lane: motion)

- `src/App.jsx`: lazy route `<Route path="/colophon" element={<Colophon />} />`, `const Colophon = lazy(() => import('./pages/Colophon.jsx'))`.
- New `src/pages/Colophon.jsx` + `src/pages/colophon.css`. Title "How this site is built". Uses `<Nav />` and `<Footer />` (read only imports).
- Sections: (1) Design: a short list of the rules applied in this pass (sentence-case labels, no pulsing dots or floating chips, one accent, tokens for both themes, one filled button per group) and credit "Design rules adapted from Unslop and Hallmark" with links to their GitHub repos (check each repo's licence text in the scratch rules folder and credit as it requires). (2) Motion: each library primitive running live in a small demo box (reveal, stagger, scroll scene, flip-book loop with Pause), plus a page-local "Reduce motion" switch that adds `.motion-off` to the page root (CSS in colophon.css disables `.m-*` animations). (3) Library: link to `docs/MOTION_LIBRARY.md` and `src/lib/motion/` on GitHub (`links.github` + `/harshal-portfolio`; if that repo is private, link nothing: see decision D6).
- No numbers, no counts of primitives, no claims about AI authorship.
- Not in the nav. Linked from the footer (reel) and the palette (motion adds `{ id: 'sec-colophon', group: 'Sections', label: 'How this site is built', to: '/colophon' }` and `{ id: 'sec-start', group: 'Sections', label: 'Start here', to: '/#start' }` in `src/lib/palette.js`).
- Tests `src/pages/Colophon.test.jsx`: renders heading, the reduce-motion switch has `aria-pressed`, credit links present; `palette.test.js` updated for the 2 new items.

### F11. Designer audit-and-fix (lane: designer)

Keep layout and content. Fix only what the rules flag. Items, in priority order:

1. **Eyebrows.** `global.css .eyebrow`: remove `text-transform: uppercase` and `letter-spacing: 0.14em`; sentence case, `var(--fs-small)`, `color: var(--muted)`. Delete eyebrows that only name the next section: `ProjectsSection.jsx` "Selected work", `SkillsSection.jsx` "Toolbox" (and `.skills-eyebrow`), `AboutSection.jsx` "About the engineer", `SystemDesign.jsx` "System design", `NotFound.jsx` "Error 404" (fold into the h1 or a plain line). `ProjectCard.jsx` and `DemoLayout.jsx` category stays as plain muted text (it identifies something). Hero eyebrow is handled by reel (F5). Remove `--fs-eyebrow` once unused.
2. **Middle-dot meta strings and arrows.** `ProjectCard.jsx`: role on one line, dates on the next as `<time>`-like muted mono text (no `·`). Remove `↗` from "Launch demo" and "System design" (internal routes); keep `↗` + sr-only "(opens in a new tab)" on every `target="_blank"` link (add it to `Nav.jsx` Résumé). One filled button per card ("Launch demo"); others become `.btn` outline or text links.
3. **Pulsing and looping decoration.** Remove `animation: pulse … infinite` from `.pill-live .dot` (global.css) and `.pill-live-dot` (home.css); remove the dot from `StatusPill` in `badges.jsx` (status reads as text with a hairline border). Remove `.skill-cloud li` drift and `@keyframes drift`; remove `.cover-fallback-grid .grid-rect` grid-drift. `.t-caret`: delete the infinite blink in home.css (reel re-adds a 5-beat blink in avatar.css). Delete `.tdot` and `.terminal-bar` CSS (reel removes the JSX). Delete `@keyframes pulse` if unused.
4. **Tokens, no hex outside tokens.css.** Move `#7fd1bd`, `#fff`, `#e8f5f0`, `#0b3d34` in home.css (terminal, skills panel), and `.pill-building` colours in global.css, to tokens declared in both theme blocks: `--term-accent`, `--skills-accent`, `--skills-on-accent`, `--warn-text`, `--warn-bg`. Add tokens the other lanes use: `--room-bg`, `--room-text`, `--room-muted`, `--beam`, `--note-bg` (company note), `--fs-small` (~0.85rem), `--fs-h3` (1.6rem → used by `.project-title`), spacing `--s-1`..`--s-12` (4 px steps), `--dur-micro` 120ms, `--dur-short` 220ms, `--dur-long` 420ms, `--radius-ctl` 10px. Demo CSS hex literals: second pass only if time allows.
5. **Type.** `--fs-h2: clamp(1.7rem, 3.2vw, 2.4rem)`. Weights to a 400/500/600 system (hero h1 750→650, h2 720→600, `.project-title` 720→600, `.wordmark` 760→650, `.cover-fallback-title` 780→650). Small text: zero tracking (`.metric strong` `-0.01em` → 0; `.cover-fallback-cat`, `.skill-detail-cat` uppercase + tracking removed). Add `text-wrap: balance` on h1/h2, `text-wrap: pretty` on paragraphs, `overflow-wrap: break-word; min-width: 0` on display heads. Keep the rule `.metric strong, .kpi dd, .terminal { … var(--font-mono) … tabular-nums }` intact (Motion.test).
6. **Radii.** `.btn`, `.tab`, `.theme-toggle` → `var(--radius-ctl)`; keep `--pill` for `.chip`, `.pill`, `.skill-chip`, status badges only.
7. **Colour.** Replace `--pa-violet #6d5bd0` with a non-purple hue (default: slate `#4f6475`, check ≥ 3:1 against `--surface` in both themes; keep the token *name* so `accent: 'violet'` in projects.js still works, or add `--pa-slate` and alias `--pa-violet: var(--pa-slate)`). `.project-card` top stripe 4px → 2px. Run `src/covers/covers.test.jsx` after.
8. **Hover and surfaces.** `.project-card:hover` and `.btn:hover`: no translateY lift; use a border-colour + surface step; press = `scale(0.98)`. Dim-others opacity 0.55 → 0.7 (keep the `:has()` rule inside the mouse-only media query; Motion.test checks it). Dark theme cards: drop the 24px-blur shadow, keep surface steps.
9. **Glass.** `.nav` (home.css) and demo nav (demo.css) `backdrop-filter: blur(10px)` → solid `color-mix(in srgb, var(--bg) 94%, transparent)`.
10. **Rhythm.** `.section` 5.5rem everywhere → Start here sits 2.5rem below the hero (`#start.section { padding-top: … }` via a modifier class `section-tight` that motion applies to StartHere; designer defines `.section-tight`), full spacing before Skills and About. Snap off-grid spacing values in home.css/global.css to `--s-*`.
11. **Card in card.** `.skill-detail` bordered translucent box inside `.skills-panel` → a column separated by a hairline rule.
12. **Global.** `html, body { overflow-x: clip }`; themed `::selection`, `caret-color`, `scrollbar-color`.
13. **Demo pages.** `src/demos/*/d25.css` `.d25-h`, `market-sentiment/kit.css` (and other `kit.css` copies) `.dk-head h3`, `demo.css` `.tldr-card h3`, lane labels, `.insight-label`, `.d-lane-title`: sentence case, no tracking, weight 600, muted.
14. **Section heads.** `ProjectsSection` h2 "Projects" → "All projects" (Start here now precedes it), sub line unchanged except remove "Start anywhere." (it now conflicts with Start here). Keep "Skills, traced to the work". About h2 stays his name.
15. **Copy punctuation.** In JSX copy of designer-owned files, replace `—`/`–` used as dashes with commas or parentheses. Never touch `projects.js`.
16. **Spotlight.** Keep the pointer spotlight (user-chosen feature, see D1) but halve `--spot` alpha in both themes so the projector beam is the page's one strong light.

**Guard test** (designer, new `src/styles/designRules.test.js`, reads CSS/JSX as text):
- no `text-transform: uppercase` in `global.css`, `home.css`, `demo.css`, `src/demos/**/*.css` except an explicit allowlist (`kbd`);
- no `infinite` in `global.css`, `home.css`, `src/styles/motion.css`, `src/components/reel/*.css` except the demo loading spinner (allowlist by selector);
- no hex colour literals in `global.css`, `home.css`, `motion.css`, `src/components/reel/*.css`, `src/components/motion/*.css`;
- every `@keyframes` used in `global.css`/`home.css` is disabled in a `prefers-reduced-motion: reduce` block;
- the string `otocapital` appears nowhere under `src/` and `public/` (text files);
- the string `Computer Science` appears nowhere under `src/`;
- no `·` (middle dot) in `ProjectCard.jsx`, `Hero.jsx`, `TerminalCard.jsx`.
Designer also updates `Motion.test.jsx` and `navFeatures.test.jsx` where its own CSS/JSX changes break them (do not weaken the honesty checks).

### F12. Canonical address (lane: motion)

`index.html`: add `<link rel="canonical" href="https://harshal-portfolio-umber.vercel.app/">` and `<meta property="og:url" content="https://harshal-portfolio-umber.vercel.app/">` (default, see D4). No change to `public/resume.pdf` (Harshal must regenerate it himself; it currently names the github.io address).

---

## 3. Lanes and file ownership

Every existing file below has exactly one owner. A lane may **read/import** any file but **edit** only its own. New files live only in the lane's folders.

### Lane "designer" (Unslop + Hallmark audit-and-fix, F11)

Owns existing files:
- `src/styles/tokens.css`, `src/styles/global.css`, `src/styles/home.css`, `src/styles/demo.css`
- `src/components/ProjectCard.jsx`, `src/components/ProjectsSection.jsx`, `src/components/SkillsSection.jsx`, `src/components/AboutSection.jsx`, `src/components/AboutSection.css`, `src/components/badges.jsx`, `src/components/Nav.jsx`, `src/components/DemoLayout.jsx`, `src/components/SystemDesign.jsx`, `src/components/CoverFallback.jsx`, `src/components/CommandPalette.css`
- `src/pages/NotFound.jsx`
- `src/lib/spotlight.js` (only if needed for D1)
- every demo stylesheet: `src/demos/*/*.css` (afm, d25, aud, atf, cc, hks, hyd, kg, lma, kit, market, bill, gate, nv, opsagent, rag, regrag, road, sanwaad, stem, urdu, audit)
- tests: `src/components/Motion.test.jsx`, `src/components/navFeatures.test.jsx`, `src/components/SystemDesign.test.jsx`, `src/components/SystemDesignToc.test.jsx`, `src/covers/covers.test.jsx` (update only if its own changes break them)

New files: `src/styles/designRules.test.js`.

### Lane "motion" (animator + library + Kayzee features: F1, F7, F8, F9 CSS, F10, F12)

Owns existing files:
- `src/App.jsx` (routes `/hi/:company`, `/colophon`)
- `src/pages/Home.jsx` (mounts; see §4)
- `src/main.jsx` (import `./styles/motion.css`; keep the `@fontsource-variable/jetbrains-mono` import and `initSpotlight()`)
- `src/lib/motion.js` (becomes a re-export), `src/components/Mark.jsx` (only if it moves onto library helpers)
- `src/lib/palette.js`, `src/lib/palette.test.js`, `src/components/CommandPalette.jsx` (only if a new item needs it)
- `index.html`

New files: `src/lib/motion/*` (`index.js`, `reduced.js`, `reveal.js`, `inView.js`, `loop.js`, `stagger.js`, `motion.test.js`), `src/styles/motion.css`, `src/components/motion/*` (`StartHere.jsx`, `StartHere.css`, `StartHere.test.jsx`, `CompanyNote.jsx`, `CompanyNote.css`, `CompanyNote.test.jsx`), `src/data/featured.js`, `src/lib/company.js`, `src/lib/company.test.js`, `src/pages/Colophon.jsx`, `src/pages/colophon.css`, `src/pages/Colophon.test.jsx`, `docs/MOTION_LIBRARY.md`.

### Lane "reel" (F2, F3, F4, F5, F6)

Owns existing files:
- `src/components/Hero.jsx`, `src/components/TerminalCard.jsx`, `src/components/Footer.jsx`
- `src/pages/DemoPage.jsx` (mount only)

New files: `src/components/reel/*` (`Avatar.jsx`, `avatar.css`, `Projector.jsx`, `projector.css`, `NowBuilding.jsx`, `now-building.css`, `CopyEmail.jsx`, `copy-email.css`, and tests `Avatar.test.jsx`, `Projector.test.jsx`, `NowBuilding.test.jsx`, `CopyEmail.test.jsx`, `Hero.test.jsx`, `Footer.test.jsx`), `src/data/reel/projectorSteps.js`.

Nobody edits: `src/data/projects.js`, `src/data/oldPortfolio.js`, `src/demos/**/*.js(x)`, `src/covers/*.jsx`, `vercel.json`, `public/*`, `package.json`.

---

## 4. Cross-lane contracts (both sides must match exactly)

1. **Home composition** (motion edits `src/pages/Home.jsx`):
   ```jsx
   import StartHere from '../components/motion/StartHere.jsx'
   import CompanyNote from '../components/motion/CompanyNote.jsx'
   import Projector from '../components/reel/Projector.jsx'
   import NowBuilding from '../components/reel/NowBuilding.jsx'
   // <Nav />
   // <main id="main" tabIndex={-1}>
   //   <CompanyNote />            // renders null unless on /hi/:company
   //   <Hero />
   //   <StartHere stage={(slug) => <Projector slug={slug} />} />
   //   <ProjectsSection /> <SkillsSection /> <AboutSection />
   // </main>
   // <Footer />
   // <NowBuilding variant="home" />
   ```
   Motion's own tests must not render `Home.jsx` (reel files may not exist yet); the checker tests Home after all lanes land.
2. **Projector**: default export, props `{ slug: string }`, root `id="projector-stage"`, classes `projector m-scroll-rise`, beam element class `projector-beam`. StartHere's selector buttons use `aria-controls="projector-stage"`.
3. **NowBuilding**: default export, props `{ variant?: 'home' | 'demo' }`. Reel mounts it in `DemoPage.jsx`; motion mounts it in `Home.jsx`. z-index 60.
4. **Anchors**: StartHere is `<section id="start">`; Hero primary action and NowBuilding link to `#start` / `/#start`.
5. **Routes**: motion adds `/colophon` and `/hi/:company`; reel's Footer links to `/colophon`.
6. **Motion library API** (motion provides, reel consumes): `import { useInView, usePausableLoop, useReducedMotion, stagger } from '../../lib/motion/index.js'`. Signatures as in F8. If reel lands first, it may temporarily implement the same signatures locally in `src/components/reel/` and switch the import before finishing; the final code must import from `src/lib/motion/`.
7. **CSS classes** owned by motion's `motion.css`: `.m-rise`, `.m-stagger`, `.m-scroll-rise`, `.m-flip-enter`, `.projector .projector-beam` scroll rule. Designer must not define `.m-*`. Designer defines `.section-tight`, which motion applies on StartHere.
8. **Tokens** owned by designer's `tokens.css` (listed in F11 item 4). Reel and motion use them with fallbacks to existing tokens: `var(--room-bg, var(--term-bg))`, `var(--room-text, var(--term-text))`, `var(--room-muted, var(--term-muted))`, `var(--fs-small, 0.85rem)`, `var(--dur-short, 220ms)`, `var(--radius-ctl, 10px)`, `var(--note-bg, var(--accent-soft))`, `var(--term-accent, var(--accent))`.
9. **Terminal**: reel keeps `className="terminal"` on the screen element and keeps the sr-only `<dl>`; designer keeps the `.metric strong, .kpi dd, .terminal` mono rule.
10. **Hero contract** (checked by designer-owned `Motion.test.jsx`): `.hero-line` `--i` order 0..5; h1 text "Messy, regulated processes. Agents that follow the policy."; sub sentence unchanged; Marks "follow the policy" and "test them until I trust them". The `@keyframes hero-line-in` stays in `home.css` (designer).

---

## 5. Order and checks

- Lanes run in parallel. Each lane runs only its own new test files plus the existing tests it owns.
- The checker then runs `npx vitest run --maxWorkers=1` and `npm run build`, and checks at 360 px (CSS review: no fixed widths > 328 px, wraps present) and both themes by token review.
- Definition of done per feature: behaviour as specced, reduced-motion path, keyboard path, 360 px path, tests green, no new hex literals, no new dependencies.

---

## 6. Decisions for Harshal (defaults chosen, nothing blocked)

- **D1 Pointer spotlight.** Both rule sets flag a cursor-following glow. Default: keep it (you chose it) at half strength. Alternative: remove it so the projector beam is the only light.
- **D2 Long project list.** Default: keep all 21 full cards under "All projects" (you chose "keep layout and content"). Alternative: compact one-line rows for everything outside Start here, which roughly halves the page on phones.
- **D3 Four flagships.** Default: Sanwaad, RegRAG, Voice Agent Audit, Negotiation Gate (the OTO Capital work, as employer proof). Alternative: only the first three.
- **D4 One address.** Default canonical: `https://harshal-portfolio-umber.vercel.app/`. Your `public/resume.pdf` names `harshaaalll.github.io`; regenerate the PDF yourself so both agree (we will not edit the PDF).
- **D5 Heading typeface.** Default: keep Inter, fix weights and scale. Alternative: a system serif stack for h1/h2 only (no download, but rendering differs between Windows, macOS and Android).
- **D6 Colophon source links.** Default: link to the GitHub repo only if it is public; otherwise the colophon shows no source links.
- **D7 Avatar look.** The avatar is a simple geometric illustration, not a likeness. Review it once it is built; it can be swapped out without touching other features.
- **D8 `/hi/:company` links.** Default on; anyone can craft a greeting link, limited to 40 safe characters and not indexed. Alternative: drop the feature.

## Decisions taken by Harshal (2026-12-21)

- D1 Pointer spotlight: **removed** (code, CSS, tokens; Motion.test.jsx now checks it stays gone). The projector beam is the page's only light.
- D2 Project list: **compact rows**. All projects render as one line each (`src/components/ProjectRow.jsx`): name, role, first result, Demo link, and a Details button that opens the full ProjectCard, so no content is lost. Filters still work on all projects.
- D3 Flagships: **keep 4** (Sanwaad, RegRAG, Voice Agent Audit, Negotiation Gate).
- D7 Avatar: **keep for now**; possible redraw later with the Hairline skill.

## Animations and polish, round 2 (2026-12-21)

Harshal approved both lists below. Where they differ from the earlier "rejected" notes in this spec (no parallax, no loops), these decisions win, and only for the cases named here.

### A. Unslop polish pass (light slop, polish mode)

Unslop's second look found only light slop, so this is a polish pass: palette, type family, layout and content stay.

- **Weights.** Headings drop from 600–650 to 500 (`h1`–`h4` base, `.section-head h2`, hero h1, project, skills, about, not-found, demo and system-design titles, Start here titles, diagram titles). Hierarchy comes from size and colour. 600 stays only for rare emphasis: button labels, key figures (`.metric strong`, `.kpi dd`, step numbers) and the wordmark. Nothing is above 600.
- **Radius by size.** New token `--radius-chip: 8px`. `.chip`, `.skill-chip` and `.wf-chip` use it instead of `--pill`. Tabs and the segmented theme/about toggles keep `--radius-ctl` (10px). Real pills remain only for status badges (`.pill`, `.mode-badge`, `.prepared-label`).
- **No italic.** `.flow-note` and `.flow-footnote` (system design pages) are plain; the note keeps the accent colour, the footnote stays muted.
- **Cover labels.** The small descriptor in every project cover (`src/covers/Frame.jsx`) is set as written, in sentence case, with normal tracking and weight 500, instead of uppercase with 2.4 tracking.
- **Start here.** The bullet dot before the selected "Preview" is gone. Selection shows as accent text with a 2px underline and the row's surface step.

### B. Eight animations from Harshal's references

1. Lights out + projector on (theme switch dims the page, then the projector beam and wall come up; View Transitions when available).
2. Push-in to the demo (the projector wall scales up into the demo page via react-router `viewTransition`; plain navigation otherwise; middle-click and keyboard unaffected).
3. Hand-drawn name (an original sketchy "Harshal" line that draws in once; the real name text stays in the DOM).
4. Say-hello marquee above the home footer contacts, with a visible Pause/Play button, pause on hover, focus and off screen, static under reduced motion.
5. Scroll-lit About text (CSS scroll-driven, inside `@supports` and no-preference; reads as one normal paragraph to screen readers).
6. Flip-book projector steps (a short 3D page flip instead of a fade).
7. Sticker pops (small original SVG stickers beside 2–4 key words; decorative, `aria-hidden`).
8. Subtle hero parallax (avatar and terminal move at most ~12px with scroll and fine pointer; off on touch and reduced motion).

Every one of them: static final state under `prefers-reduced-motion: reduce`, transform/opacity/clip-path/filter only, content visible if JS or the feature is missing, one easing curve (`--ease`) and the duration tokens, no horizontal overflow at 360px, both themes.

### Guard allowlist (`src/styles/designRules.test.js`)

The guard still bans looping decoration and parallax everywhere. Two narrow exceptions, each tied to one file:

- **`src/components/anim/marquee.css`** may use `infinite`, but only inside `@media (prefers-reduced-motion: no-preference)`. The file must also have an `animation-play-state: paused` state (driven by the Pause button, hover and focus). Any `infinite` outside that block fails, as does any loop in any other stylesheet (the demo `.spinner` remains the only other allowed loop).
- **`src/components/anim/parallax.css`** is the only stylesheet allowed to mention parallax. It may move things with `transform` only (no top/left/width/height/margin rules or transitions), each `translate` stays within 12px, and it must contain a `prefers-reduced-motion` rule. Every other stylesheet under `src/` fails if it mentions parallax.

The guard now also scans `src/components/motion/*.css` and `src/components/anim/*.css` for loops, and adds a "polish pass" block that checks decision A (heading weights, no italic, chip radius, cover labels, no Preview dot).
