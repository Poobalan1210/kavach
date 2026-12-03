import { AbsoluteFill, useCurrentFrame } from "remotion";
import { CASES } from "../synced/story";
import { C, FONT, enter, rise } from "../theme";
import { Highlight, Kicker, Push, Sfx } from "../ui";

/** 0:00 — the real reported cases, figures as each outlet reported them. */
export function Cases({ dur }: { dur: number }) {
  const f = useCurrentFrame();
  const titleUp = rise(f, 30, 24);
  return (
    <AbsoluteFill>
      <Push dur={dur} from={1} to={1.05}>
        <AbsoluteFill style={{ fontFamily: FONT, alignItems: "center" }}>
          <div style={{ position: "absolute", top: 400 - titleUp * 290, textAlign: "center", ...enter(f, 8, 26) }}>
            <Kicker color={C.danger} style={{ fontSize: 26 + (1 - titleUp) * 14 }}>“Digital arrest” · already happening, as reported</Kicker>
          </div>
          <div style={{ position: "absolute", top: 210, display: "flex", gap: 44 }}>
            {CASES.map((c, i) => {
              const at = 45 + i * 75;
              return (
                <div key={c.place} style={{
                  width: 540, padding: "40px 40px 36px", borderRadius: 32, background: "rgba(255,255,255,0.05)",
                  border: "1px solid rgba(255,255,255,0.12)", boxShadow: "0 30px 80px rgba(0,0,0,0.35)", ...enter(f, at, 24, 40),
                }}>
                  <div style={{ color: C.sky, fontSize: 26, fontWeight: 800, letterSpacing: 3, textTransform: "uppercase" }}>{c.place}</div>
                  <div style={{ color: C.danger, fontSize: 74, fontWeight: 800, letterSpacing: -1.5, marginTop: 10, whiteSpace: "nowrap" }}>{c.amount}</div>
                  <div style={{ color: C.white, fontSize: 30, fontWeight: 700, marginTop: 6 }}>{c.who}</div>
                  <div style={{ color: C.w70, fontSize: 25, lineHeight: 1.4, marginTop: 14, minHeight: 140 }}>{c.what}</div>
                  <div style={{ color: C.w50, fontSize: 21, marginTop: 18, fontStyle: "italic" }}>Source: {c.sourceName}</div>
                </div>
              );
            })}
          </div>
          <Highlight at={345} size={56} style={{ top: 790, width: "100%", textAlign: "center" }}>
            Nobody hacked them. <span style={{ color: C.danger }}>They paid.</span>
          </Highlight>
          <div style={{ position: "absolute", top: 880, color: C.w50, fontSize: 20, ...enter(f, 240, 20, 0) }}>
            Figures are each outlet's, not ours.
          </div>
        </AbsoluteFill>
      </Push>

      {CASES.map((c, i) => <Sfx key={c.place} at={45 + i * 75} src="hit-weak.mp3" volume={0.22} />)}
    </AbsoluteFill>
  );
}
