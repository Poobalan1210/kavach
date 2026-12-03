import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from "remotion";
import { Call } from "./scenes/Call";
import { Cases } from "./scenes/Cases";
import { Close, Real } from "./scenes/Close";
import { Fork } from "./scenes/Fork";
import { Meet } from "./scenes/Meet";
import { Results } from "./scenes/Results";
import voice from "./voice.json";
import { BG, C, FONT, fall, rise, s } from "./theme";

/**
 * Each voice line starts at a scene-local cue (seconds) chosen to land on its visual beat, or right
 * after the previous line, whichever is later. Scene lengths come from the table below.
 */
const PLAN: { id: string; sec: number; el: (dur: number) => React.ReactNode; cues: Record<string, number> }[] = [
  { id: "cases", sec: 17.5, el: (d) => <Cases dur={d} />, cues: { c1: 0.6, c2: 7.4, c3: 11.5 } },
  { id: "meet", sec: 23.5, el: (d) => <Meet dur={d} />, cues: { m1: 0.5, m2: 6.2, m3: 10.8, m4: 15.6 } },
  { id: "call", sec: 31.5, el: (d) => <Call dur={d} />, cues: { k1: 0.8, k2: 6.0, k3: 15.8, k4: 20.2, k5: 24.8 } },
  { id: "fork", sec: 25, el: () => <Fork />, cues: { f1: 0.5, f2: 3.4, f3: 12.6, f4: 18.9 } },
  { id: "results", sec: 35, el: () => <Results />, cues: { r1: 0.5, r2: 6.1, r3: 13.7, r4: 19.2, r5: 25.4 } },
  { id: "real", sec: 21, el: () => <Real />, cues: { a1: 0.5, a2: 2.9, a3: 8.5, a4: 15.1 } },
  { id: "close", sec: 19.5, el: (d) => <Close dur={d} />, cues: { e1: 0.5, e2: 6.0, e3: 8.7, e4: 12.0 } },
];

const GAP = 0.3;
let at = 0;
const SCENES = PLAN.map((p) => {
  const lines = (voice.scenes as Record<string, { id: string; text: string; file: string; sec: number }[]>)[p.id];
  let prevEnd = 0;
  const placed = lines.map((l) => {
    const start = Math.max(p.cues[l.id] ?? 0, prevEnd + GAP);
    prevEnd = start + l.sec;
    return { ...l, start: at + start, end: at + prevEnd };
  });
  if (prevEnd + 0.6 > p.sec) throw new Error(`scene ${p.id}: voice runs to ${prevEnd.toFixed(1)}s, scene is ${p.sec}s`);
  const sc = { ...p, start: at, end: at + p.sec, lines: placed };
  at += p.sec;
  return sc;
});
export const TOTAL = s(at);
const LINES = SCENES.flatMap((x) => x.lines);
// The closing line is on screen in large type, so it isn't repeated as a caption.
const CAPTIONS: [number, number, string][] = LINES.filter((l) => l.id !== "e4").map((l) => [l.start, l.end + 0.25, l.text]);

function Captions() {
  const f = useCurrentFrame();
  const cur = CAPTIONS.find(([a, b]) => f >= s(a) && f < s(b));
  if (!cur) return null;
  const [a, b, text] = cur;
  const o = Math.min(rise(f, s(a), 6), fall(f, s(b) - 6, 6));
  return (
    <AbsoluteFill style={{ justifyContent: "flex-end", alignItems: "center", paddingBottom: 46 }}>
      <div style={{ maxWidth: 1700, padding: "14px 34px", borderRadius: 18, background: "rgba(3,8,18,0.82)", color: C.white, fontFamily: FONT,
        fontSize: 38, fontWeight: 600, lineHeight: 1.32, textAlign: "center", opacity: o, boxShadow: "0 10px 40px rgba(0,0,0,0.4)" }}>
        {text}
      </div>
    </AbsoluteFill>
  );
}

function Fade({ dur, children }: { dur: number; children: React.ReactNode }) {
  const f = useCurrentFrame();
  return <AbsoluteFill style={{ opacity: Math.min(rise(f, 0, 12), fall(f, dur - 12, 12)) }}>{children}</AbsoluteFill>;
}

export function Main() {
  return (
    <AbsoluteFill style={{ background: BG }}>
      {SCENES.map((sc) => {
        const dur = s(sc.end) - s(sc.start);
        return (
          <Sequence key={sc.id} name={sc.id} from={s(sc.start)} durationInFrames={dur}>
            <Fade dur={dur}>{sc.el(dur)}</Fade>
          </Sequence>
        );
      })}
      {LINES.map((l) => (
        <Sequence key={l.id} name={`vo ${l.id}`} from={s(l.start)} durationInFrames={s(l.sec) + 10} layout="none">
          <Audio src={staticFile(l.file)} volume={1} />
        </Sequence>
      ))}
      <Captions />
    </AbsoluteFill>
  );
}
