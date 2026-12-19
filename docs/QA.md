# QA report (2026-12-20)

## Check results
| # | Check | Result |
|---|---|---|
| 1 | `npm run build` | Pass (largest demo chunk nvidia-catalog 17.3 KB gz; main bundle 110 KB gz) |
| 1 | `npx vitest run` | Pass: 242 existing tests; with new `src/demos/allDemos.test.jsx` (77 tests) the total is 319 |
| 1 | `npx oxlint src` | Pass (exit 0): 0 errors, 9 warnings (see below) |
| 2 | Honesty scan (SPEC §2.1, §2.3) | Pass with 1 open item. No original-project figure (98.6%, 90%, 0.92, 472, 14%, 93.9%, INR 689, 0.938 …) appears outside `projects.js`. Model scores shown in demos (airfare R²/MAE, hastkala AUC, urdu WER, BM25 scores) are computed live and labelled synthetic/live. The required labels are all there: Prepared raw ASR output, Prepared judge output, Prepared draft, Prepared summary, Prepared translations, Replay of a scripted/recorded run. Every `demoMode` matches what the demo does. |
| 3 | Forbidden content | Pass: no CGPA, marks, vanity counters, "Computer Science", private work email, API keys, or employer data. `origin: 'work'` re-creation note is shown on the card and the demo page. |
| 4 | Runtime | Pass: `vite preview` served `/`, `/resume.pdf`, `/favicon.svg`, all 20 `/projects/<slug>` and 20 `/projects/<slug>/system-design` routes, and every `/assets` file from index.html (46 URLs, all 200). Playwright/puppeteer not installed, so I added `src/demos/allDemos.test.jsx`: all 19 registered demos server-render without throwing, have 3-4 steps, a full `design` object, every node lane in `lanes`, every edge end an existing node id, and no duplicate node ids. `vercel.json` has the SPA rewrite. |
| 5 | Accessibility (static) | Pass: every `<img>` has alt, every `target=_blank` link has `rel="noopener noreferrer"`, decorative SVGs have `aria-hidden` (diagrams use role="img" + aria-label), buttons and inputs are labelled (the scanner's only hits were false positives: wrapping `<label htmlFor>` / aria-label), and `prefers-reduced-motion` is handled in `global.css` and the demo CSS files. |
| 6 | Links and content | Pass: GitHub, LinkedIn, /resume.pdf, email and phone come from `src/lib/links.js`. All 18 repo URLs are public on GitHub (checked with `gh api`). Code ↗ shows whenever `repo` is set. kg-rag (private repo) and math-tutor have no Code link. The upcoming math-tutor card shows no demo or system-design link. |

## Findings
| Severity | File:line | Issue | Fixed? / suggested fix |
|---|---|---|---|
| Medium | src/demos/voice-agent-audit/index.jsx:20 | Design node sub "six intents, three language styles" is a count about the original project that is not in `projects.js` (SPEC §2.1). | Open. Lead: add it to the fact bank / `projects.js` or reword to "several intents and language styles". |
| Low | src/components/AboutSection.jsx:24 | Education says "Electrical and Electronics Engineering" but leaves out the minor in Computing & Intelligence. | Open. Lead decides whether to add "with a minor in Computing & Intelligence". |
| Low | src/demos/rag-chatbot/index.jsx:60 | The system-design copy repeats "6 GB to 2 GB". This is allowed because it matches metric DG-02 in `projects.js`. | No action needed. Keep the copy in sync if DG-02 changes. |
| Low | src/demos/medical-bill-ocr/render.js:75 | tesseract.js loads its worker, core and language data from its default public CDN on first use. The UI says this ("download once on first use"). The download is free and needs no key, but it is not self-hosted. | Open. Optional: self-host under /public and set `workerPath`/`corePath`/`langPath`. |
| Low | src/demos/hydrera/analytics.js:6, airfare-ml/model.js:88,132, audit-insight/nlp.js:107 | oxlint `unicorn(no-new-array)` warnings. | Not fixed (cosmetic, in builder-owned files). Change to `Array.from({ length: n }, …)`. |
| Low | src/demos/medical-bill-ocr/parse.js:41,45,59,66 | oxlint `no-useless-escape` on `\-` inside regexes. | Not fixed (cosmetic). Remove the backslash, or move `-` to the end of the character class. |
| Info | src/demos/ | There are 19 demo folders plus 1 upcoming project (20 projects). The brief said 18 + 1. | The lead should confirm the count. Nothing on the site shows a vanity counter. |
| Info | src/lib/links.js:4 | The LinkedIn URL could not be checked automatically because LinkedIn blocks bots. | Lead: open it once by hand. |

## Added
- `src/demos/allDemos.test.jsx`: a shared contract and server-render test for every registered demo (77 tests).
