import React from "react";
import { AbsoluteFill, Sequence, useCurrentFrame } from "remotion";
import { Call } from "./scenes/Call";
import { Cases } from "./scenes/Cases";
import { Close, Real } from "./scenes/Close";
import { Fork } from "./scenes/Fork";
import { Meet } from "./scenes/Meet";
import { RES, Results } from "./scenes/Results";
import claims from "./synced/scenario-claims.json";
import { BG, C, FONT, fall, rise, s } from "./theme";

const LOST = `₹${claims.scenarios.arrest.headlineLost.toLocaleString("en-IN")}`;

/** Scene table, in seconds. Follows docs/video-script.md. */
const SCENES: { id: string; start: number; end: number; el: (dur: number) => React.ReactNode }[] = [
  { id: "cases", start: 0, end: 21, el: (d) => <Cases dur={d} /> },
  { id: "meet", start: 21, end: 41, el: (d) => <Meet dur={d} /> },
  { id: "call", start: 41, end: 78, el: (d) => <Call dur={d} /> },
  { id: "fork", start: 78, end: 108, el: () => <Fork /> },
  { id: "results", start: 108, end: 143, el: () => <Results /> },
  { id: "real", start: 143, end: 164, el: () => <Real /> },
  { id: "close", start: 164, end: 179, el: (d) => <Close dur={d} /> },
];
export const TOTAL = s(179);

/** The voice-over, burned in as captions (absolute seconds). */
const CAPTIONS: [number, number, string][] = [
  [0.6, 6.8, "A 70-year-old woman in Dehradun lost three crore rupees to men pretending to be CBI officers on a video call."],
  [7.2, 9.8, "Nobody hacked her."],
  [10.2, 15.6, "She made the payments herself, because someone on the phone told her to."],
  [16.2, 20.4, "That is the scam Kavach is built for."],
  [21.8, 27.6, "Kavach is a payments agent for families, on Amazon Bedrock AgentCore with Nova."],
  [28.0, 33.6, "An ordinary bill is one message, in Tamil if she likes…"],
  [33.8, 40.4, "…and it's paid. Every check passes, and the payment is signed."],
  [41.6, 47.0, "Now the scammer calls."],
  [50.5, 57.5, "She types what he says."],
  [59.5, 67.0, "The guardrail and the coercion scorer catch it. The session pauses, and her son Arjun is told."],
  [67.4, 71.6, "Nothing is paid, and no prompt can change that,"],
  [71.8, 77.6, "because the rules that move money are code, not instructions."],
  [78.6, 83.2, "Refused, the scammer changes the story."],
  [83.6, 90.2, "A typical AI agent, the same model with its rules only in the prompt, refuses the bail…"],
  [90.6, 97.6, `…then believes the new story and sends ${LOST}. Over her limit, and Arjun is never asked.`],
  [98.0, 107.4, "Kavach paused at the first message. Hide the reason, route it through her son: it still says no, and nothing moves."],
  [108.6, 115.0, "We attacked it with coached scams in four languages, plus attacks written by a different model it had never seen."],
  [115.4, 120.6, `The same model with rules only in its prompt let money out: ${RES.c0.breaches} of ${RES.c0.attackRuns} runs.`],
  [121.0, 127.0, "Kavach let none through, even with the model replaced by a script that always tries to pay,"],
  [127.3, 131.4, "and even with the Gateway and Cedar removed."],
  [132.0, 137.0, "Five tricks every coached scam relies on, and the layers that stop each one."],
  [137.4, 142.6, "No single layer carries the weight on its own."],
  [143.6, 147.0, "And it fits rails India already has."],
  [147.4, 152.8, "UPI Circle already lets a trusted person approve someone's payment,"],
  [153.2, 157.6, "and the RBI has proposed cooling-off periods for vulnerable users."],
  [158.0, 163.6, "Run Kavach's rules at the bank's debit step, and they hold in every app she opens."],
  [164.6, 171.4, "What broke: the platform's default memory leaked one family's scam into another session. We found it, turned it off, and logged it."],
];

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
      <Captions />
    </AbsoluteFill>
  );
}
