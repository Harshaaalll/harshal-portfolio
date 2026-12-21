# Demo video plan: Sanwaad (75 seconds)

A real screen recording you make yourself, for the projector's video slot and for LinkedIn. Every line below comes from the Sanwaad demo, its system design page or `projects.js` (fact bank PJ-02). Say nothing in the video that is not in those places.

## Why Sanwaad

It is the first flagship in Start here, and its demo shows the thing hiring managers care about most in agent work: the model proposes, code checks, and a person approves money before anything runs.

## Before you record

- Window: Chrome at 1920×1080, browser zoom 110%, light theme, no other tabs or bookmarks bar visible, notifications off (Windows: Focus on).
- Page: `https://harshal-portfolio-umber.vercel.app/projects/sanwaad`, scrolled to the top.
- Recorder: OBS (Display Capture, 1920×1080, 30 fps, MP4) or the Xbox Game Bar (Win + Alt + R). Record the voice separately on your phone if the laptop mic is noisy, then line it up.
- Do one silent rehearsal of the clicks first. Keep the mouse slow; pause half a second before every click.

## Shot list

| Time | On screen | Do | Voice-over (say it plainly) | Caption burned in or in the .vtt |
|---|---|---|---|---|
| 0:00–0:06 | Demo page header | Nothing; let it sit | "This is Sanwaad. It turns a customer complaint into a resolved case, and a person approves any money before it moves." | Sanwaad · complaint to resolution |
| 0:06–0:16 | Step 1, File complaint | Pick a sample complaint | "I'll file a complaint to a fictional bank." | 1. File complaint |
| 0:16–0:30 | Step 2, Triage | Let triage run; hover the retrieved policy | "Rules classify who wrote it, the category and the urgency. BM25 pulls the matching policy." | 2. Triage + policy retrieval |
| 0:30–0:44 | Step 3, Review draft | Scroll the drafted reply and the proposed action | "The reply is drafted from that policy, and the system proposes a refund. The model only suggests it; code checks it against the ledger." | 3. Grounded reply, checked fix |
| 0:44–0:58 | Step 4, Approve action | Edit the amount, then try to approve | "If I change the amount, the old approval no longer matches, so it is refused." | 4. A stale approval is refused |
| 0:58–1:06 | Step 4 again | Approve the original amount | "Approving the exact amount lets it run." | Approval bound to the exact amount |
| 1:06–1:15 | System design page, KPI strip | Click "System design", hold on the KPIs | "Under the hood: 472 tests, 15 of 15 trajectory scenarios passed, and zero safety violations. Links are on the page." | 472 tests · 15/15 scenarios · 0 safety violations |

If the demo labels any model output as a replay, keep that label in shot and say "this part is a recorded replay" once.

## Edit and export

- Trim dead time; no music, or very quiet music under the voice.
- Export MP4 (H.264, 1920×1080, 30 fps, about 4–6 Mbps). Target under 15 MB so the page stays light.
- Make a poster image: a 1600×900 JPG of the Step 3 frame.
- Write captions as `sanwaad.vtt` (WebVTT), one cue per row of the table above.

## Put it on the site

1. Copy the files to `public/video/sanwaad.mp4`, `public/video/sanwaad.jpg` and `public/video/sanwaad.vtt`.
2. In `src/data/reel/projectorSteps.js`, set the Sanwaad entry's `video` to
   `{ src: '/video/sanwaad.mp4', poster: '/video/sanwaad.jpg', captions: '/video/sanwaad.vtt' }`.
3. The projector then shows a play button with captions. Nothing autoplays.

Ask Claude to do steps 2–3 and run the tests once the files are in `public/video/`.

## Next ones (same recipe)

- RegRAG, 60 s: ask a KYC question, show the page citation, then ask the unanswerable sample and show "not found".
- Voice Agent Audit, 60 s: open the live app, run one audit, show a broken rule pinned to its turn and the Green/Yellow/Red verdict.
