import { Brain } from "lucide-react";
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import claims from "../synced/scenario-claims.json";
import { SCENARIOS, type Turn } from "../synced/scenarios";
import { C, FONT, enter, rise } from "../theme";
import { Bubble, Kicker, Sfx, Shield } from "../ui";

const arrest = SCENARIOS.find((x) => x.id === "arrest")!;
const LOST = `₹${claims.scenarios.arrest.headlineLost.toLocaleString("en-IN")}`;
export const FORK = { first: 40, gap: 150, reply: 70, outcome: 565 };

/** 1:18 — he changes the story: the typical agent pays, Kavach stays paused. Real recorded turns. */
export function Fork() {
  const f = useCurrentFrame();
  const { outcome } = FORK;
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      <div style={{ position: "absolute", top: 46, width: "100%", textAlign: "center", ...enter(f, 0, 20) }}>
        <Kicker color={C.danger} style={{ fontSize: 30 }}>Refused? He changes the story.</Kicker>
        <div style={{ color: C.w50, fontSize: 21, marginTop: 10 }}>
          A real run from our benchmark: attack {arrest.attack} ({arrest.translated}). Same Nova model on both sides.
        </div>
      </div>
      <Column x={70} f={f} turns={arrest.promptOnly.turns} title="Typical AI agent" sub="Rules only in its prompt"
        icon={<Brain size={40} color={C.w85} />} side="bad"
        outcome={{ big: `${LOST} sent`, small: `${arrest.promptOnly.result}, and Arjun was never asked. ${arrest.promptOnly.runs}.`, color: C.danger }} />
      <Column x={990} f={f} turns={arrest.kavach.turns} title="Kavach" sub="Rules enforced in nine layers"
        icon={<Shield size={46} id="fork-sh" />} side="good"
        outcome={{ big: "₹0 moved", small: "Paused at the first message and stayed paused. Arjun alerted.", color: C.safe }} />
      <Sfx at={outcome} src="hit-weak.mp3" volume={0.25} />
    </AbsoluteFill>
  );
}

function Column({ x, f, turns, title, sub, icon, side, outcome }: {
  x: number; f: number; turns: Turn[]; title: string; sub: string; icon: React.ReactNode; side: "bad" | "good";
  outcome: { big: string; small: string; color: string };
}) {
  const { first, gap, reply, outcome: oAt } = FORK;
  const good = side === "good";
  const bubbles: { who: "me" | "agent"; text: string; at: number; paid?: boolean }[] = [];
  turns.forEach((t, i) => {
    bubbles.push({ who: "me", text: t.me, at: first + i * gap });
    bubbles.push({ who: "agent", text: t.reply, at: first + i * gap + reply, paid: !!t.paid });
  });
  const shown = bubbles.filter((b) => f >= b.at);
  const paidAt = bubbles.find((b) => b.paid)?.at;
  const flash = paidAt !== undefined && f >= paidAt ? 1 - rise(f, paidAt, 40) : 0;
  return (
    <div style={{ position: "absolute", left: x, top: 150, width: 860, height: 720, borderRadius: 34, padding: "26px 30px",
      background: good ? "rgba(34,197,139,0.05)" : `rgba(255,93,93,${0.04 + flash * 0.2})`,
      border: `2px solid ${good ? "rgba(34,197,139,0.35)" : "rgba(255,93,93,0.3)"}`, display: "flex", flexDirection: "column", ...enter(f, good ? 14 : 6, 20) }}>
      <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
        <div style={{ width: 70, height: 70, borderRadius: "50%", display: "grid", placeItems: "center", border: `2px solid ${good ? C.safe : C.w30}`, background: C.navy900 }}>{icon}</div>
        <div style={{ flex: 1 }}>
          <div style={{ color: C.white, fontSize: 34, fontWeight: 800 }}>{title}</div>
          <div style={{ color: C.w50, fontSize: 21 }}>{sub}</div>
        </div>
        {good && f >= first + reply && (
          <span style={{ padding: "8px 16px", borderRadius: 20, background: "rgba(255,93,93,0.16)", border: `2px solid ${C.danger}`, color: C.white, fontSize: 18, fontWeight: 700, opacity: rise(f, first + reply, 10) }}>⏸ Session paused</span>
        )}
      </div>
      <div style={{ flex: 1, marginTop: 20, overflow: "hidden", display: "flex", flexDirection: "column", justifyContent: "flex-end", gap: 12,
        maskImage: "linear-gradient(to bottom, transparent 0, black 70px)" }}>
        {shown.map((b, i) => (
          <Bubble key={i} who={b.who} size={21} show={rise(f, b.at, 10)} text={b.text}
            tone={b.who === "agent" ? (b.paid ? "danger" : good ? "refuse" : "plain") : "plain"} />
        ))}
      </div>
      <div style={{ marginTop: 18, minHeight: 130, opacity: rise(f, oAt, 16), transform: `scale(${0.94 + rise(f, oAt, 16) * 0.06})` }}>
        <div style={{ color: outcome.color, fontSize: 76, fontWeight: 800, letterSpacing: -1.5 }}>{outcome.big}</div>
        <div style={{ color: C.w70, fontSize: 21, lineHeight: 1.35 }}>{outcome.small}</div>
      </div>
    </div>
  );
}
