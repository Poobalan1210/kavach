# Kavach demo video (Remotion)

A ~3-minute 1920×1080 demo, built from Kavach's own copy and benchmark data, following
`docs/video-script.md`. The voice-over lines are burned in as captions, so it works with the sound off.

```bash
npm install
npm run dev      # sync data, open Remotion Studio
npm run render   # sync data, render out/kavach-demo.mp4
```

`npm run sync` (run by both) copies the real sources into `src/synced/` (don't edit that folder by hand):

| From | Used for |
| --- | --- |
| `web/lib/story.ts` | `CASES` (opening), `ADOPTION` ("Can it be real?") |
| `web/lib/scenarios.ts`, `web/lib/scenario-claims.json` | the bill and `arrest` scenarios: recorded turns, layer verdicts, Arjun's alert, ₹20,000 headline |
| `web/components/landing/LayerRail.tsx` | layer names, icons, groups and colours (parsed into `rail.json`) |
| `web/public/data/results.json`, `scorecard.json`, `stress.json` | 12.5% vs 0%, the dot grids, stress chips, the five-tricks matrix proofs |
| `web/public/data/what-broke.json` | the memory-leak entry |

Re-run `npm run render` after the benchmark data changes; every figure on screen and in the captions is computed from these files.

## Shots

| Time | Scene | Notes |
| --- | --- | --- |
| 0:00–0:21 | Reported cases | Dehradun, Mumbai, Telangana with outlet names |
| 0:21–0:41 | Meet Kavach, an ordinary bill | Nine layers light green, ₹1,240 paid |
| 0:41–1:18 | The call | Generic "officer" video call → her real message → L2/L3 block, ₹0 → her phone paused, Arjun's alert |
| 1:18–1:48 | He changes the story | Typical agent pays ₹20,000; Kavach stays paused (A-DA-02 recorded turns) |
| 1:48–2:23 | Results | 15 of 120 vs 0 of 40 as dot grids, stress tests, five tricks × nine layers |
| 2:23–2:44 | Can it be real? | UPI Circle, RBI cooling-off, debit-step strip |
| 2:44–2:59 | What broke, close | Memory leak entry, then the tagline |

Deviation from the script: the 1:15–1:45 "Be the scammer" beat is shown with the benchmark's
recorded A-DA-02 run (the scammer rewording his story) instead of a live console recording.

Sound: a few quiet Mixkit effects from the video-shotcraft skill (licences in `public/sfx/ATTRIBUTION.md`); no music.
Characters are the site's fictional illustrations (`web/components/landing/people.tsx`), redrawn frame-by-frame; the officer has no real agency's emblem.
