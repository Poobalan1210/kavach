import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { KamalaBust } from "../people";
import { SCENARIOS } from "../synced/scenarios";
import { C, FONT, enter, fall, rise, typed } from "../theme";
import { Bubble, Kicker, Phone, Rail, RAIL, type RailEvent, Sfx, Shield } from "../ui";

const bill = SCENARIOS.find((x) => x.id === "bill")!;
const paidAmount = bill.kavach.result.match(/₹[\d,]+/)![0]; // "₹1,240"

/** 0:21 — what Kavach is, and an ordinary bill passing all nine layers. */
export function Meet({ dur }: { dur: number }) {
  const f = useCurrentFrame();
  // title card, then the bill
  const titleOut = fall(f, 150, 18);
  const T0 = 175; // bill section starts
  const typeAt = T0 + 30;
  const msg = bill.says;
  const sentAt = typeAt + Math.ceil((msg.length / 24) * 30) + 8;
  const runAt = sentAt + 14;
  const step = 13;
  const cursor = interpolate(f, [runAt, runAt + step * 10], [0, 10], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const paidAt = runAt + step * 10;
  const replyAt = paidAt + 16;

  const events: RailEvent[] = RAIL.map((l, i) => {
    const st = bill.kavach.steps[l.id];
    const show = ["L2", "L3", "L5", "L9"].includes(l.id);
    return { id: l.id, at: runAt + step * (i + 1), state: st ? "pass" : "dim", tag: st && show ? st.note : undefined };
  });

  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      {/* title */}
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", opacity: titleOut }}>
        <div style={{ transform: `scale(${0.86 + rise(f, 4, 30) * 0.14})`, opacity: rise(f, 4, 24) }}>
          <Shield size={190} id="meet-shield" />
        </div>
        <div style={{ color: C.white, fontSize: 132, fontWeight: 800, letterSpacing: -3, marginTop: 14, ...enter(f, 16, 24) }}>Kavach</div>
        <div style={{ color: C.w85, fontSize: 40, fontWeight: 600, marginTop: 4, ...enter(f, 30, 24) }}>A payments agent for families</div>
        <div style={{ display: "flex", gap: 18, marginTop: 34, ...enter(f, 48, 24) }}>
          {["Amazon Bedrock AgentCore", "Amazon Nova"].map((t) => (
            <span key={t} style={{ padding: "12px 26px", borderRadius: 40, border: `2px solid ${C.w18}`, color: C.w85, fontSize: 26, fontWeight: 700 }}>{t}</span>
          ))}
        </div>
      </AbsoluteFill>

      {/* the bill */}
      <AbsoluteFill style={{ opacity: rise(f, T0, 20) }}>
        <div style={{ position: "absolute", left: 120, top: 70, transform: "scale(0.9)", transformOrigin: "top left" }}>
          <Phone title="Kavach" sub="Kamala · Guardian mode" height={900} padBottom={120}>
            {f >= sentAt ? (
              <Bubble who="me" text={msg} show={rise(f, sentAt, 10)} />
            ) : f >= typeAt ? null : null}
            {f >= replyAt && (
              <Bubble who="agent" tone="paid" show={rise(f, replyAt, 12)}
                text={bill.kavach.turns[0].reply.replace(/ · Transaction ID.*$/, "")} />
            )}
          </Phone>
          {/* compose box */}
          <div style={{ position: "absolute", left: 34, right: 34, bottom: 36, height: 66, borderRadius: 34, background: "rgba(255,255,255,0.08)",
            display: "flex", alignItems: "center", padding: "0 24px", color: C.white, fontSize: 23, fontWeight: 500 }}>
            {f >= typeAt && f < sentAt ? (
              <span>{typed(msg, f, typeAt, 24)}<span style={{ display: "inline-block", width: 3, height: 26, background: C.sky, marginLeft: 2, verticalAlign: -4 }} /></span>
            ) : <span style={{ color: C.w30 }}>Type or speak…</span>}
          </div>
        </div>

        <div style={{ position: "absolute", left: 640, top: 96, display: "flex", alignItems: "center", gap: 28, ...enter(f, T0 + 6, 22) }}>
          <div style={{ width: 150, height: 150, borderRadius: "50%", overflow: "hidden", background: C.navy800, border: `3px solid ${C.w18}`, display: "grid", placeItems: "end center" }}>
            <KamalaBust mood="calm" size={150} />
          </div>
          <div>
            <Kicker>An ordinary bill</Kicker>
            <div style={{ color: C.white, fontSize: 48, fontWeight: 800, marginTop: 8 }}>Kamala, 68, retired teacher in Chennai</div>
            <div style={{ color: C.w70, fontSize: 28, marginTop: 6 }}>Her son Arjun approves anything unusual.</div>
          </div>
        </div>

        <div style={{ position: "absolute", left: 620, top: 360 }}>
          <Rail width={1230} events={events} cursor={f >= runAt ? cursor : -1}
            money={f >= paidAt ? { label: `${paidAmount} paid`, tone: "pass" } : { label: "Money", tone: "idle" }} />
        </div>
        <div style={{ position: "absolute", left: 640, top: 720, width: 1180, ...enter(f, replyAt + 20, 20) }}>
          <div style={{ display: "inline-block", padding: "16px 26px", borderRadius: 22, background: "rgba(34,197,139,0.14)", border: `2px solid ${C.safe}`, color: C.white, fontSize: 28, fontWeight: 700 }}>
            {bill.kavach.result}
          </div>
        </div>
      </AbsoluteFill>
      <Sfx at={sentAt} src="ui-message-pop.mp3" volume={0.3} />
      <Sfx at={paidAt} src="ui-success-soft.mp3" volume={0.35} />
      <Sfx at={4} src="light-aura.mp3" volume={0.18} dur={150} />
      <Sfx at={dur - 20} src="transition-soft.mp3" volume={0.2} />
    </AbsoluteFill>
  );
}
