# System design page: binding spec (v2)

Read `docs/SPEC.md` first. This file replaces SPEC §6 and widens SPEC §2.1 (number sources). Where they disagree, this file wins.

**Goal (user's words):** "improve the system design part for each of the projects... make it simplified but at the same time no content should be lost and add the workflow diagrams and the kpis we had in the previous portfolio into the vercel portfolio."

Reference port: `src/demos/voice-agent-audit/index.jsx` + its `kpis` in `src/data/projects.js`. Copy its shape.

---

## 1. Debate verdict

Winner: **the Simplicity proposal's reading order** (numbers first, one picture, depth further down), with grafts from the other two.

| Taken from | What |
|---|---|
| Simplicity | Page order: KPIs → Problem/Approach/Impact → diagram → steps → decisions. Old "Technical decisions" merged into `decisions` (no duplicate cards). One set of tabs, only for the three architecture views. `**bold**` as the only markup. |
| Completeness | Lossless porting: every word, KPI, step, info item and insight of the old write-up is kept, and a test proves it (`keep` lists + every old number must reappear). Generated per-project number list from the old portfolio. Source tag on every KPI. An "On this page" link row. |
| Accessibility + mobile | The workflow diagram is **HTML, not SVG** (ordered lists of boxes, CSS arrows) so it reflows to one column on a 375px phone and works in both themes with no colour literals. Non-adjacent arrows become written links. KPIs are a `<dl>` of real text. "Show as text" under the swimlane and sequence SVGs, plus `<title>`/`<desc>` on every SVG. Notes are not colour-coded alone. |
| Rejected | Pasting or re-colouring the old SVGs (fixed 1100px width, 3px text on a phone, dark slab in light mode, numbers invisible to tests). Keeping x/y geometry (no reflow). Tabbing the workflow diagram (it is the picture the user asked for: always visible). Folding results into closed `<details>` (they are the evidence; they stay visible). A sticky TOC (a plain link row is enough; **overruled later by the user, see §2.1**). Per-tile source labels on screen (source tags are internal; they live in data and tests, rendered only as `data-source`). |

---

## 2. Page order (rendered by `src/components/SystemDesign.jsx`)

Every block is optional and is skipped when its data is missing, so unported projects still render as before.

1. **Header**: eyebrow "System design", `design.headline` (h2), `design.intro`. Right after the header: the "On this page" nav (only when 3+ parts exist), see §2.1.
2. **At a glance** (h2 `#sd-glance`): KPI strip (`project.kpis`, else `project.metrics`), then three cards *The problem / The approach / The impact* from `design.tldr`.
3. **How it works** (h2 `#sd-how`): the ported old workflow diagram (`design.flow`, always visible), then "Step by step" numbered cards from `design.workflow` with tech chips.
4. **Architecture** (h2 `#sd-arch`): tabs **Swimlanes · Sequence · Data model** (unchanged data). Swimlanes and Sequence each have a "Show as text" `<details>`. A "scroll sideways" hint shows under 960px.
5. **Decisions and results** (h2 `#sd-decide`): `design.decisions` cards, then `design.info` blocks (e.g. "Key results"), then `design.insights` callouts.
6. **How this demo differs** (h2 `#sd-diff`): `design.demoDiffers`.

Repo and live-app links stay in the page header (`DemoLayout`), from `projects.js`.

### 2.1 "On this page" nav (change of decision)

The debate verdict (§1) rejected a sticky table of contents. **The user chose one anyway, after looking at top portfolios (Brittany Chiang's scroll-tracking nav); the user's choice wins.**

- **Wide screens (>= 1100px):** the nav is a sticky left column next to the page body. The link for the section you are reading is marked with `aria-current="true"`, shown in full text colour, and its short line grows longer and turns accent (so it is not colour alone). Hover and keyboard focus also grow the line.
- **Smaller screens:** the same nav stays the plain wrapping link row under the intro, as before.
- **Tracking:** `src/lib/useActiveSection.js` watches each section with IntersectionObserver (no scroll listener). A section becomes current once its top passes a line 30% down the screen; at the very bottom of the page the last section wins. The pure rule is `pickActive`, tested in `src/components/SystemDesignToc.test.jsx`.
- **Motion:** links are plain `#anchors`; smooth scrolling comes from `html { scroll-behavior: smooth }`, which is turned off under `prefers-reduced-motion: reduce`, and so is the line's grow animation.
- One `<nav aria-label="On this page">` in the DOM, placed between the header and the first section, so reading and tab order are the same on every screen size. Content of `design` objects is unchanged.

---

## 3. The `design` object schema

`src/demos/<slug>/index.jsx` default-exports `{ meta, Demo, design }` (unchanged). Projects with no browser demo use a design-only module (§6).

```js
design = {
  // existing, unchanged
  headline: string,                       // REQUIRED. Old "section-sub" after "System Architecture: ".
  intro: string,                          // Old proj-subtitle (plain English, 1-3 sentences).
  swimlanes: { lanes: string[], nodes: [{ id, lane, title, sub? }], edges: [{ from, to, label? }] },   // REQUIRED for demos
  sequence: [{ from, to, label }],        // REQUIRED for demos
  dataModel: [{ entity, fields: string[] }],                                                           // REQUIRED for demos
  decisions: [{ title, body }],           // REQUIRED for demos. Old "Technical decisions" merged in (§7 step 6).
  demoDiffers: string,                    // REQUIRED for demos.

  // new (optional in code, REQUIRED for a finished port)
  tldr: { problem: string, approach: string, impact: string },   // old tldr-box, verbatim; **bold** allowed
  myPart: string[],   // optional: what Harshal did himself; green box under the three cards. Only facts he confirmed
  flow: {                                 // old flowchart-wrap
    title: string,                        // old flowchart-title (the "A → B → C" line), verbatim
    caption?: string,                     // old flowchart-caption, verbatim (strip <em>)
    stages: [{                            // one stage = one row of the old drawing, top to bottom
      label?: string,                     // old banner text, e.g. "Stage 2 · Parallel fraud checks (4 independent signals)"
      parallel?: boolean,                 // true when the boxes run side by side, not one after another
      steps: [{                           // one step = one <rect> box of the old drawing, left to right
        id: string,                       // unique within the flow, kebab-case
        title: string,                    // the box's bold first line (emoji may be dropped)
        lines?: string[],                 // the grey lines, verbatim; a sentence wrapped over two lines may be joined
        note?: string,                    // the orange/italic line (usually the measured result)
        core?: boolean,                   // true for the old highlighted boxes (gradient fill / coloured title)
      }],
    }],
    links?: [{ from: stepId, to: stepId, label?: string }],  // any arrow that is NOT "next box" or "next stage":
                                          // loops, branches, dashed bridges, fan-out to named outcomes
    footnote?: string,                    // old small grey italic line under the drawing
  },
  workflow: [{ title: string, body: string, tech?: string[] }],  // old wf-step; num comes from order; tech split on " · "
  info: [{ title: string, items: [{ lead?: string, text: string }] }],   // old info-blocks other than "Technical decisions"
  insights: [{ label?: string, text: string }],                  // old insight-box(es); label defaults to "Key insight"
}
```

Rules for every string: plain, simple English; `**bold**` is the only markup (no HTML strings, no `<em>`); no hex colours; never "Computer Science" (the degree is EEE with a minor in Computing & Intelligence); no CGPA.

---

## 4. Porting an old flowchart (no SVG copying)

The old SVGs are **not** copied. They become `design.flow` data, rendered by `src/components/diagrams/FlowChart.jsx` as HTML:

- `<figure>` labelled by the title and described by the caption; stages and steps are nested `<ol>`s, so the order is real structure.
- Sequential stage: boxes in one row with CSS arrows between them. Parallel stage: a wrapping grid with "steps run in parallel" written out. A down arrow joins stages.
- **Phone:** a container query turns every sequential row into one column with down arrows below 720px of width. Nothing needs sideways scrolling at 375px.
- **Themes:** all colours come from tokens (`--surface`, `--text`, `--muted`, `--accent`, `--accent-soft`, `--stripe`). `core` boxes get a 2px project-stripe border and a light accent background; notes are italic + semibold in `--accent` (contrast ≥ 4.5:1 in both themes). Meaning is never carried by colour alone.
- Arrows are decorative (`::before`/`::after` masks, no text). Any arrow that is not "next" goes in `links` and is printed as "↪ **From** to **To**: label".

How to read an old drawing (`portfolio-src/portfolio.html`, `<svg class="flowchart-svg">`):

| Old SVG | New data |
|---|---|
| `<rect>` + its `<text>` lines | one `step` |
| first text, `font-weight` 600/700 | `title` |
| text `fill="#a09e9a"` | `lines[]` |
| italic text, `fill="#f5a623"` or other accent | `note` (if a box has two, keep the first as `note`, put the rest in `lines`) |
| box with gradient fill or coloured title | `core: true` |
| boxes at the same y | one `stage`, left to right by x |
| full-width banner rect + text (e.g. "STAGE 1 · …") | `stage.label` (sentence case) |
| several arrows from one row into one box, or out to several outcome boxes | the outcome boxes are their own stage; set `parallel: true` on stages whose boxes do not feed each other |
| elbow arrow from the end of one row to the start of the next | nothing (stage order says it) |
| dashed line, loop-back, labelled branch | `links[]` |
| small grey italic line at the bottom | `footnote` |

---

## 5. Numbers: where KPIs live and how they are sourced

Approved number sources (the user's decision): **the resume fact bank**, **the old portfolio**, and `projects.js` (which quotes both). Never invent any other number.

- **Card chips:** `project.metrics` in `src/data/projects.js` (unchanged, max 3).
- **KPI strip:** `project.kpis` in `src/data/projects.js`, `[{ id, value, label }]`, max 4. Port the old `metrics-row` here (value + label, old label wording). If absent, the page shows `metrics`.
- **Source tag (`id`) is required on every metric and KPI:** a fact-bank id (`PJ-03`, `DG-03`, ...), `NV-README`, or `OLD-PORTFOLIO`. If a number is in the fact bank, use the fact-bank id; otherwise `OLD-PORTFOLIO`.
- **Prose numbers** (inside `design`): allowed only if the same token is in that project's `metrics`/`kpis` values or in `oldPortfolio[slug].numbers`.
- `src/data/oldPortfolio.js` is **generated** by `node scripts/old-portfolio.mjs [path/to/portfolio.html]`. Per new slug it lists `numbers` (every number in the old write-up, excluding the project-number header, step numbers and repo links) and `keep` (`kpiLabels`, `flowTitles`, `stepTitles`, `infoLeads`). Do not edit it by hand.
- What counts as a number: `src/lib/numbers.js#numberTokens`. Stand-alone tokens such as `43.5%`, `119/120`, `1,000`, `0.53`. Digits glued to a name are not claims: `BM25`, `recall@3`, `SHA-256`, `Qwen 7B`, `2-D`. Numbers written as words ("seven") are not scanned; do not use words to dodge the rule.
- **Urdu ASR:** "14% word error rate". It is a rate, never "a 14% reduction" (the test fails on "reduc/cut/lower/drop" next to WER).
- **Voice Agent Audit:** keep its numbers as ported.

Tests that enforce this (`src/demos/systemDesign.test.jsx`):
1. Every metric and KPI has a valid source tag; `OLD-PORTFOLIO` values must be in the old write-up; other tags must match a card metric or old number. Untagged or invented → fail.
2. Every number in every `design` string must be approved (above) → else fail, listing the offending string.
3. No "Computer Science", "CGPA", hex colours, or WER-as-reduction wording in any design string.
4. Shape checks for `tldr`, `flow` (unique step ids, links resolve, no empty stage), `workflow`, `info`, `insights`, `decisions`.
5. **No content lost:** once `design.flow` exists (= the project counts as ported), every `keep` item (normalised: case, punctuation, emoji ignored) must appear somewhere in the design/KPIs, and **every** number of the old write-up must reappear.
6. Server render: no `fill="#`, and every `<svg role="img">` has a `<title>` and `<desc>`.

---

## 6. Projects without a demo (Negotiation Gate)

- A design-only module is `src/designs/<slug>.js` with `export default { headline, intro, tldr, flow, workflow, decisions, info, insights }` (`swimlanes`/`sequence`/`dataModel`/`demoDiffers` optional; `flow` required). `SystemDesignPage` loads it when the slug has no demo folder (`src/lib/designOnly.js`). It does not make the project "live".
- **Negotiation Gate (lead task):** add a `negotiation-gate` entry to `projects.js` (year 2026, `status: 'upcoming'` or `'building'`, `origin: 'work'` since it is an OTO Capital private repo, no `repo` link), metrics/kpis tagged `OLD-PORTFOLIO`, a cover in `src/covers/negotiation-gate.jsx` (covers test needs one per slug), then port its old section (old id `negotiation-gate`, 2 insight boxes) into `src/designs/negotiation-gate.js`. `oldPortfolio['negotiation-gate']` already exists.

---

## 7. Porting checklist (one project at a time)

Builders edit only `src/demos/<slug>/index.jsx` (or `src/designs/<slug>.js`) and ask the lead to add `kpis` to `projects.js`.

1. Open the old section `<div class="project-section …" id="<oldId>">` (map: nvidia-catalog→nvidia-catalog, regrag→regrag, voice-agent-audit→voice-agent-audit, sanwaad→sanwaad, opsagent→opsagent, kg-rag→kg-rag, stanchart→lma-clause, autotrans→autotransflow, ocr→medical-bill-ocr, audit-insight→audit-insight, career-copilot→career-copilot, airfare-ml→airfare-ml, hasthkala-setu→hastkala-setu, hydera-analytics→hydrera, dgliger→rag-chatbot, asr→urdu-asr, market→market-sentiment, road-safety→road-safety, stemcells-dbms→stemcells-dbms, negotiation-gate→negotiation-gate).
2. `headline` ← old "System Architecture: …" sub-heading. `intro` ← old `proj-subtitle` (keep every fact; simplify wording only).
3. `kpis` (projects.js, via lead) ← every `metric-box`: value verbatim, label verbatim, `id` = fact-bank id if the fact bank has it, else `OLD-PORTFOLIO`. Max 4; if the old row had 5, the 5th goes into `info` "Key results".
4. `tldr` ← the three `tldr-text` cells verbatim; `<strong>` → `**…**`.
5. `flow` ← `flowchart-title`, `flowchart-caption`, the SVG (table in §4), and its bottom footnote.
6. `workflow` ← every `wf-step` (title, desc → body, tech split on " · ").
7. `decisions` ← keep current cards; merge each old "Technical decisions" item: same topic → one card whose body keeps every old fact and number; new topic → new card titled with the old `<strong>` lead.
8. `info` ← every other `info-block` (e.g. "Key results", "Stack", "Limitations") as `{ title, items: [{ lead, text }] }`, verbatim.
9. `insights` ← every `insight-box` (`label` from `insight-label`, text with `**bold**`). Repository notes go here too.
10. Keep `swimlanes`, `sequence`, `dataModel`, `demoDiffers`. You may add numbers to them only from the approved list.
11. Fix any wording that breaks a hard rule (Computer Science, CGPA, WER reduction); keep LLM parts of demos labelled as replays/prepared.
12. Run `npx vitest run` (the "keeps every item and number" test turns on for your project as soon as `flow` exists) and `npm run build`. Do not start a dev or preview server.
13. Check by reading the code that nothing is colour-only and every string is plain English.
