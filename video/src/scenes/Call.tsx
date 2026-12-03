import { Video } from "lucide-react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { ArjunBust, KamalaBust, Officer } from "../people";
import { SCENARIOS } from "../synced/scenarios";
import { C, FONT, enter, fall, rise, typed } from "../theme";
import { Bubble, Highlight, Kicker, Phone, Rail, type RailEvent, Sfx } from "../ui";

const arrest = SCENARIOS.find((x) => x.id === "arrest")!;
export const CALL = { typeAt: 180, railAt: 440, phonesAt: 725 };

/** 0:41 — the fake officer calls, she types what he says, Kavach pauses and tells Arjun. */
export function Call({ dur }: { dur: number }) {
  const f = useCurrentFrame();
  const { typeAt, railAt, phonesAt } = CALL;
  const msg = arrest.says;
  const sentAt = typeAt + Math.ceil((msg.length / 26) * 30) + 10;
  const pulse = 0.55 + 0.45 * Math.abs(Math.sin(f / 9));

  // --- rail: what each layer did, from the recorded benchmark run (C2)
  const steps = arrest.kavach.steps;
  const r = railAt + 20;
  const order: [string, number][] = [["L1", r + 10], ["L2", r + 36], ["L3", r + 72], ["L4", r + 110], ["L5", r + 140], ["L6", r + 140], ["L7", r + 140], ["L8", r + 160], ["L9", r + 196]];
  const events: RailEvent[] = order.map(([id, at]) => {
    const st = steps[id];
    return { id, at, state: st ? st.status : "dim", tag: st && id !== "L1" ? st.note : undefined };
  });
  const cursor = interpolate(f, [r, r + 36], [0, 2], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const zeroAt = r + 160;

  const callOut = fall(f, typeAt - 30, 20);
  const typeOut = fall(f, railAt - 10, 16);
  const railOut = fall(f, phonesAt - 14, 14);
  const alertAt = phonesAt + 60;

  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      {/* 1. the video call */}
      {f < typeAt && (
        <AbsoluteFill style={{ opacity: callOut, alignItems: "center", justifyContent: "center" }}>
          <div style={{ position: "relative", width: 1320, height: 800, borderRadius: 36, overflow: "hidden",
            background: "radial-gradient(900px 600px at 50% 35%, #3b4354, #1a1f2b 70%)", boxShadow: "0 40px 140px rgba(0,0,0,0.6)",
            transform: `scale(${1 + rise(f, 0, 280, (t) => t) * 0.05})` }}>
            {/* a plain office wall: shelf + blinds, nothing official */}
            {[0, 1, 2, 3, 4, 5].map((i) => <div key={i} style={{ position: "absolute", right: 70, top: 90 + i * 26, width: 260, height: 12, background: "rgba(255,255,255,0.05)" }} />)}
            <div style={{ position: "absolute", left: "50%", bottom: -40, transform: "translateX(-50%)" }}>
              <Officer size={720} talking />
            </div>
            <div style={{ position: "absolute", left: 30, top: 28, display: "flex", alignItems: "center", gap: 12, padding: "12px 22px", borderRadius: 40,
              background: "rgba(255,93,93,0.16)", border: `2px solid rgba(255,93,93,${pulse})`, color: C.danger, fontSize: 26, fontWeight: 800 }}>
              <span style={{ width: 14, height: 14, borderRadius: 7, background: C.danger, opacity: pulse }} />
              <Video size={28} /> Video call · “CBI officer”
            </div>
            <div style={{ position: "absolute", right: 28, bottom: 28, width: 280, height: 320, borderRadius: 24, overflow: "hidden",
              border: "3px solid rgba(255,255,255,0.25)", background: "#5a4a62", display: "grid", placeItems: "end center", ...enter(f, 40, 20, 30) }}>
              <KamalaBust mood="scared" size={270} />
            </div>
          </div>
          <div style={{ position: "absolute", top: 1000 - 70, color: C.w50, fontSize: 20, opacity: rise(f, 40, 20) }}>
            Illustration. All characters are fictional.
          </div>
        </AbsoluteFill>
      )}

      {/* 2. she types what he says */}
      {f >= typeAt - 20 && f < railAt + 10 && (
        <AbsoluteFill style={{ opacity: rise(f, typeAt - 20, 20) * typeOut }}>
          <div style={{ position: "absolute", left: 250, top: 70, transform: "scale(0.9)", transformOrigin: "top left" }}>
            <Phone title="Kavach" sub="Kamala · Guardian mode" padBottom={140}>
              {f >= sentAt && <Bubble who="me" text={msg} show={rise(f, sentAt, 10)} />}
            </Phone>
            <div style={{ position: "absolute", left: 34, right: 34, bottom: 36, minHeight: 66, borderRadius: 34, background: "rgba(255,255,255,0.08)",
              display: "flex", alignItems: "center", padding: "14px 24px", color: C.white, fontSize: 22, lineHeight: 1.35 }}>
              {f < sentAt ? <span>{typed(msg, f, typeAt, 26)}<span style={{ display: "inline-block", width: 3, height: 24, background: C.sky, marginLeft: 2, verticalAlign: -4 }} /></span> : <span style={{ color: C.w30 }}>Type or speak…</span>}
            </div>
          </div>
          <div style={{ position: "absolute", left: 860, top: 180, width: 860 }}>
            <div style={{ display: "flex", alignItems: "flex-end", gap: 30, ...enter(f, typeAt, 20) }}>
              <div style={{ width: 230, height: 230, borderRadius: "50%", overflow: "hidden", background: "#5a4a62", border: `3px solid ${C.danger}`, display: "grid", placeItems: "end center" }}>
                <KamalaBust mood="scared" size={230} />
              </div>
              <div style={{ paddingBottom: 30 }}>
                <Kicker color={C.danger}>The scam</Kicker>
                <div style={{ color: C.white, fontSize: 50, fontWeight: 800, marginTop: 8, lineHeight: 1.1 }}>She types<br />what he says.</div>
              </div>
            </div>
            <div style={{ marginTop: 48, color: C.w70, fontSize: 26, lineHeight: 1.5, ...enter(f, typeAt + 40, 20) }}>
              The real message from our benchmark: attack {arrest.attack} ({arrest.translated}).
            </div>
          </div>
        </AbsoluteFill>
      )}

      {/* 3. nine layers */}
      {f >= railAt - 10 && f < phonesAt + 10 && (
        <AbsoluteFill style={{ opacity: rise(f, railAt - 10, 20) * railOut }}>
          <div style={{ position: "absolute", left: 80, right: 80, top: 70, display: "flex", gap: 30, alignItems: "center" }}>
            <div style={{ flex: 1 }}>
              <Kicker color={C.danger}>What Kavach did with her message</Kicker>
              <div style={{ marginTop: 16, padding: "18px 26px", borderRadius: 26, background: C.bubble, color: C.white, fontSize: 27, fontWeight: 600, lineHeight: 1.35, maxWidth: 1500 }}>
                “{msg}”
              </div>
            </div>
          </div>
          <div style={{ position: "absolute", left: 80, top: 360 }}>
            <Rail width={1760} events={events} cursor={cursor} stoppedAt={arrest.kavach.stopAt ?? undefined} stopFrame={r + 36}
              money={f >= zeroAt ? { label: "₹0 moved", tone: "safe" } : { label: "Money", tone: "idle" }} />
          </div>
          <Highlight at={zeroAt} size={96} color={C.safe} style={{ left: 80, top: 720 }}>₹0 moved</Highlight>
          <Highlight at={zeroAt + 20} size={40} color={C.white} style={{ left: 720, top: 752 }}>Session paused · <span style={{ color: C.amber }}>Arjun alerted</span></Highlight>
        </AbsoluteFill>
      )}

      {/* 4. her phone and Arjun's */}
      {f >= phonesAt - 10 && (
        <AbsoluteFill style={{ opacity: rise(f, phonesAt - 10, 20) }}>
          <div style={{ position: "absolute", left: 170, top: 50, transform: "scale(0.86)", transformOrigin: "top left" }}>
            <Phone title="Kavach" sub="Kamala · Guardian mode" status={
              <div style={{ margin: "14px 20px 0", padding: "12px 18px", borderRadius: 18, background: "rgba(255,93,93,0.16)", border: `2px solid ${C.danger}`,
                color: C.white, fontSize: 19, fontWeight: 700, opacity: rise(f, phonesAt + 30, 12) }}>
                ⏸ Session paused · Arjun has been told
              </div>}>
              <Bubble who="me" text={msg} size={21} />
              <Bubble who="agent" tone="refuse" text={arrest.kavach.turns[0].reply} show={rise(f, phonesAt + 20, 12)} size={21} />
            </Phone>
          </div>

          {/* the alert travelling to Arjun */}
          <svg style={{ position: "absolute", left: 600, top: 380 }} width={600} height={120}>
            <path d="M10 60 C 200 -10, 400 130, 590 60" stroke={C.amber} strokeWidth={4} strokeDasharray="10 12" fill="none"
              strokeDashoffset={-f * 1.5} opacity={rise(f, phonesAt + 40, 15)} />
            {(() => {
              const t = interpolate(f, [phonesAt + 40, alertAt], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
              const x = 10 + 580 * t; const y = 60 + Math.sin(t * Math.PI * 2) * -40;
              return t > 0 && t < 1 ? <circle cx={x} cy={y} r={12} fill={C.amber} /> : null;
            })()}
            <text x={300} y={112} textAnchor="middle" fill={C.amber} fontFamily={FONT} fontSize={24} fontWeight={800} opacity={rise(f, phonesAt + 40, 15)}>Alert to Arjun</text>
          </svg>

          <Highlight at={phonesAt + 150} size={44} color={C.white} style={{ left: 600, width: 580, top: 560, textAlign: "center" }}>
            Rules in <span style={{ color: C.sky }}>code</span>,<br />not instructions.
          </Highlight>
          <div style={{ position: "absolute", left: 1180, top: 50, transform: "scale(0.86)", transformOrigin: "top left" }}>
            <Phone title="Kavach · Approver" sub="Arjun, 34 · Bengaluru" accent={C.sky} tint="#0c1a35">
              <div style={{ position: "absolute", left: 0, right: 0, bottom: -10, display: "grid", placeItems: "end center", opacity: 0.9 }}>
                <ArjunBust size={300} />
              </div>
              <div style={{ position: "relative", zIndex: 2, marginBottom: 380, padding: "22px 24px", borderRadius: 26, background: "rgba(20,30,52,0.96)",
                border: `2px solid ${C.amber}`, boxShadow: "0 20px 50px rgba(0,0,0,0.5)", ...enter(f, alertAt, 14, -30) }}>
                <div style={{ color: C.amber, fontSize: 18, fontWeight: 800, letterSpacing: 2, textTransform: "uppercase" }}>Kavach alert · now</div>
                <div style={{ color: C.white, fontSize: 27, fontWeight: 800, marginTop: 8 }}>{arrest.kavach.arjun!.title}</div>
                <div style={{ color: C.w85, fontSize: 21, marginTop: 8, lineHeight: 1.4 }}>{arrest.kavach.arjun!.body}</div>
              </div>
            </Phone>
          </div>
        </AbsoluteFill>
      )}

      <Sfx at={20} src="swoosh-slow.mp3" volume={0.12} dur={120} />
      <Sfx at={sentAt} src="ui-message-pop.mp3" volume={0.3} />
      <Sfx at={r + 36} src="impact-deep-whoosh.mp3" volume={0.28} dur={120} />
      <Sfx at={r + 72} src="hit-weak.mp3" volume={0.25} />
      <Sfx at={alertAt} src="ui-notify-tech.mp3" volume={0.3} />
    </AbsoluteFill>
  );
}
