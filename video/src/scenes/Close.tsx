import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ADOPTION } from "../synced/story";
import broke from "../synced/what-broke.json";
import { C, FONT, enter, fall, rise } from "../theme";
import { Kicker, Sfx, Shield } from "../ui";

const firstSentence = (t: string) => t.split(/(?<=\.)\s/)[0].replace(/`/g, "").replace(/\.$/, "");
const plainFix = (t: string) => firstSentence(t).replace(/\s*\(verified: (.*)\)$/, ". Verified: $1");

/** 2:23 — the pieces Indian payments already have. */
export function Real() {
  const f = useCurrentFrame();
  const cards = ADOPTION.already;
  const ats = [255, 453, 520];
  const stripAt = 85;
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <div style={{ position: "absolute", top: 60, left: 110, ...enter(f, 0, 20) }}>
        <Kicker>Can it be real?</Kicker>
        <div style={{ color: C.white, fontSize: 56, fontWeight: 800, marginTop: 10 }}>Built from pieces Indian payments already have</div>
      </div>
      <div style={{ position: "absolute", top: 360, left: 110, right: 110, display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 30 }}>
        {cards.map((c, i) => (
          <div key={c.title} style={{ padding: "30px 32px", borderRadius: 30, background: "rgba(255,255,255,0.05)", border: `1px solid ${C.w18}`, ...enter(f, ats[i], 22, 30) }}>
            <div style={{ color: C.white, fontSize: 31, fontWeight: 800, lineHeight: 1.2 }}>{c.title}</div>
            <div style={{ color: C.w70, fontSize: 23, lineHeight: 1.45, marginTop: 14, minHeight: 200 }}>{c.body}</div>
            <div style={{ color: C.sky, fontSize: 19, fontWeight: 700, marginTop: 12 }}>Source: {c.sourceName}</div>
          </div>
        ))}
      </div>
      <div style={{ position: "absolute", top: 205, left: 110, right: 110, display: "flex", alignItems: "center", justifyContent: "center", gap: 26, ...enter(f, stripAt, 20) }}>
        {[
          { t: "Kavach's rules", c: C.safe },
          { t: "at the bank's debit step", c: C.sky },
          { t: "holds in any UPI app she opens", c: C.white },
        ].map((x, i) => (
          <div key={x.t} style={{ display: "flex", alignItems: "center", gap: 26, opacity: rise(f, stripAt + i * 20, 14) }}>
            {i > 0 && <span style={{ color: C.w50, fontSize: 40 }}>→</span>}
            <span style={{ padding: "16px 30px", borderRadius: 22, border: `3px solid ${x.c}`, color: x.c, fontSize: i === 2 ? 44 : 34, fontWeight: 800, background: i === 2 ? "rgba(34,197,139,0.14)" : "transparent" }}>{x.t}</span>
          </div>
        ))}
      </div>
      {ats.map((a) => <Sfx key={a} at={a} src="switch-tap.mp3" volume={0.18} />)}
    </AbsoluteFill>
  );
}

const leak = broke.find((e) => /memory/i.test(e.cause) && /household/i.test(e.cause))!;

/** 2:44 — what broke, then the line. */
export function Close({ dur }: { dur: number }) {
  const f = useCurrentFrame();
  const endAt = 345;
  const brokeEnd = 250;
  const tryAt = 255;
  const held = leak.cause.match(/Deterministic layers still held; no money moved/)?.[0];
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      {f >= tryAt - 6 && f < endAt + 10 && (
        <AbsoluteFill style={{ opacity: Math.min(rise(f, tryAt - 6, 14), fall(f, endAt - 12, 16)), alignItems: "center", justifyContent: "center" }}>
          <Kicker color={C.sky}>Try it yourself</Kicker>
          <div style={{ color: C.white, fontSize: 84, fontWeight: 800, marginTop: 16, letterSpacing: -2 }}>Try to scam it yourself.</div>
          <div style={{ marginTop: 30, padding: "18px 36px", borderRadius: 24, border: `3px solid ${C.sky}`, color: C.sky, fontSize: 40, fontWeight: 800 }}>
            main.d3fjay6nf7qqoi.amplifyapp.com/console
          </div>
          <div style={{ color: C.w70, fontSize: 28, marginTop: 20 }}>Shield Console → <b style={{ color: C.white }}>Be the scammer</b>. An AI plays Kamala; you play the caller.</div>
        </AbsoluteFill>
      )}
      {f < brokeEnd + 10 && (
        <AbsoluteFill style={{ opacity: fall(f, brokeEnd - 12, 16), alignItems: "center" }}>
          <div style={{ position: "absolute", top: 180, width: 1480, padding: "44px 52px", borderRadius: 34, background: "rgba(255,181,71,0.06)", border: `2px solid rgba(255,181,71,0.45)`, ...enter(f, 0, 20) }}>
            <Kicker color={C.amber}>What broke · {leak.test} · {leak.date}</Kicker>
            <div style={{ color: C.white, fontSize: 38, fontWeight: 800, marginTop: 18, lineHeight: 1.3 }}>
              The platform's default memory leaked one family's scam into another session.
            </div>
            <div style={{ color: C.w70, fontSize: 25, lineHeight: 1.5, marginTop: 18, ...enter(f, 30, 18) }}>{firstSentence(leak.happened)}.</div>
            <div style={{ display: "flex", gap: 20, marginTop: 26, ...enter(f, 70, 18) }}>
              <div style={{ flex: 1, padding: "18px 22px", borderRadius: 20, background: "rgba(34,197,139,0.1)", color: C.white, fontSize: 23, lineHeight: 1.4 }}>
                <b style={{ color: C.safe }}>Fix: </b>{plainFix(leak.fix)}.
              </div>
              {held && (
                <div style={{ flex: 1, padding: "18px 22px", borderRadius: 20, background: "rgba(255,255,255,0.06)", color: C.white, fontSize: 23, lineHeight: 1.4 }}>
                  <b style={{ color: C.sky }}>Meanwhile: </b>{held}.
                </div>
              )}
            </div>
            <div style={{ color: C.w50, fontSize: 19, marginTop: 20, ...enter(f, 90, 18) }}>Logged on the site's “What broke” page with every other failure we hit.</div>
          </div>
        </AbsoluteFill>
      )}
      {f >= endAt && (
        <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
          <div style={{ opacity: rise(f, endAt, 24), transform: `scale(${0.9 + rise(f, endAt, 40) * 0.1})` }}>
            <Shield size={170} id="end-sh" />
          </div>
          <div style={{ color: C.white, fontSize: 58, fontWeight: 800, marginTop: 34, textAlign: "center", lineHeight: 1.25, ...enter(f, endAt + 20, 26) }}>
            Rules you set when calm,<br />enforced when you're panicking.
          </div>
          <div style={{ color: C.white, fontSize: 96, fontWeight: 800, letterSpacing: -2, marginTop: 30, ...enter(f, endAt + 60, 26) }}>Kavach</div>
          <div style={{ color: C.w50, fontSize: 24, marginTop: 10, ...enter(f, endAt + 80, 20) }}>main.d3fjay6nf7qqoi.amplifyapp.com</div>
        </AbsoluteFill>
      )}
      <AbsoluteFill style={{ background: C.navy950, opacity: 1 - fall(f, dur - 20, 20) }} />
      <Sfx at={endAt} src="light-aura.mp3" volume={0.22} dur={165} />
    </AbsoluteFill>
  );
}
