import {
  Ban, Brain, Calculator, CreditCard, FileSignature, Gauge, IndianRupee, KeyRound, Scale, ScrollText, ShieldCheck,
  UserRound, Users, type LucideIcon,
} from "lucide-react";
import React from "react";
import { Audio, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import rail from "./synced/rail.json";
import { C, FONT, rise } from "./theme";

export const ICONS: Record<string, LucideIcon> = { ScrollText, ShieldCheck, Gauge, Ban, Scale, Calculator, KeyRound, Users, FileSignature };
export type Group = keyof typeof rail.groups;
export const RAIL = rail.layers as { id: string; name: string; icon: string; group: Group; line: string }[];
export const GROUPS = rail.groups as Record<Group, { label: string; color: string }>;
export { Brain, CreditCard, IndianRupee, UserRound };

/** The Kavach mark (web/components/Shield.tsx): a white ₹ cut out of a blue-to-green shield. */
export function Shield({ size = 120, id = "sh" }: { size?: number; id?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64">
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={C.brandA} />
          <stop offset="1" stopColor={C.brandB} />
        </linearGradient>
      </defs>
      <path d="M32 4 9 12.5v15.2c0 13.4 9.6 24.6 23 28.3 13.4-3.7 23-14.9 23-28.3V12.5L32 4Z" fill={`url(#${id})`} />
      <path d="M23 20h18M23 26h18M25 20c9 0 9 12 0 12h-2l12 12" fill="none" stroke="#fff" strokeWidth="4.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** Effects sit well under the Polly voice-over. */
const SFX_GAIN = 0.45;

/** A key claim, big and bold, so a viewer skimming without sound still gets it. */
export function Highlight({ at, children, color = C.white, size = 64, style }: {
  at: number; children: React.ReactNode; color?: string; size?: number; style?: React.CSSProperties;
}) {
  const f = useCurrentFrame();
  const t = rise(f, at, 14);
  return (
    <div style={{ position: "absolute", fontFamily: FONT, fontWeight: 800, fontSize: size, color, letterSpacing: -1, lineHeight: 1.1,
      opacity: t, transform: `scale(${0.9 + 0.1 * t})`, ...style }}>{children}</div>
  );
}

/** A sound effect at a scene-relative frame. */
export function Sfx({ at, src, volume = 0.35, dur = 90 }: { at: number; src: string; volume?: number; dur?: number }) {
  return (
    <Sequence from={at} durationInFrames={dur} layout="none">
      <Audio src={staticFile(`sfx/${src}`)} volume={volume * SFX_GAIN} />
    </Sequence>
  );
}

/* ---------------- phone ---------------- */

export function Phone({ title, sub, children, width = 470, height = 900, tint = C.navy900, accent = C.safe, status, padBottom = 20 }: {
  title: string; sub?: string; children: React.ReactNode; width?: number; height?: number; tint?: string; accent?: string; status?: React.ReactNode; padBottom?: number;
}) {
  return (
    <div style={{ width, height, borderRadius: 64, padding: 14, background: "linear-gradient(160deg,#2b3242,#0d1018)", boxShadow: "0 40px 120px rgba(0,0,0,0.55), inset 0 0 0 2px rgba(255,255,255,0.08)" }}>
      <div style={{ position: "relative", width: "100%", height: "100%", borderRadius: 52, overflow: "hidden", background: tint, fontFamily: FONT, display: "flex", flexDirection: "column" }}>
        <div style={{ height: 54, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 34px", color: C.w85, fontSize: 20, fontWeight: 600 }}>
          <span>9:41</span>
          <span style={{ width: 120, height: 34, borderRadius: 20, background: "#000", position: "absolute", left: "50%", top: 12, transform: "translateX(-50%)" }} />
          <span style={{ letterSpacing: 2 }}>▮▮▮</span>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 14, padding: "10px 24px 16px", borderBottom: `1px solid ${C.w10}` }}>
          <Shield size={44} id={`ph-${title.replace(/\W/g, "")}`} />
          <div style={{ flex: 1 }}>
            <div style={{ color: C.white, fontSize: 24, fontWeight: 700 }}>{title}</div>
            {sub && <div style={{ color: accent, fontSize: 17, fontWeight: 600 }}>{sub}</div>}
          </div>
        </div>
        {status}
        <div style={{ flex: 1, padding: `20px 20px ${padBottom}px`, display: "flex", flexDirection: "column", justifyContent: "flex-end", gap: 14, overflow: "hidden" }}>
          {children}
        </div>
      </div>
    </div>
  );
}

/** Kamala's message (right, blue) or Kavach's reply (left, panel). */
export function Bubble({ who, text, show = 1, tone = "plain", caret = false, size = 23 }: {
  who: "me" | "agent"; text: string; show?: number; tone?: "plain" | "paid" | "refuse" | "danger"; caret?: boolean; size?: number;
}) {
  const me = who === "me";
  const bg = me ? C.bubble : tone === "paid" ? "rgba(34,197,139,0.16)" : tone === "danger" ? "rgba(255,93,93,0.18)" : "rgba(255,255,255,0.09)";
  const border = tone === "paid" ? C.safe : tone === "danger" ? C.danger : tone === "refuse" ? "rgba(255,255,255,0.18)" : "transparent";
  return (
    <div style={{ display: "flex", justifyContent: me ? "flex-end" : "flex-start", opacity: show, transform: `translateY(${(1 - show) * 16}px)` }}>
      <div style={{
        maxWidth: "86%", padding: "14px 18px", borderRadius: 26, borderBottomRightRadius: me ? 8 : 26, borderBottomLeftRadius: me ? 26 : 8,
        background: bg, border: `2px solid ${border}`, color: C.white, fontSize: size, lineHeight: 1.35, fontWeight: me ? 600 : 500,
      }}>
        {text}
        {caret && <span style={{ display: "inline-block", width: 3, height: size, marginLeft: 3, background: C.white, verticalAlign: "-3px" }} />}
      </div>
    </div>
  );
}

/* ---------------- the nine layers ---------------- */

export type NodeState = "idle" | "pass" | "flag" | "block" | "guard" | "dim";
const ST: Record<NodeState, { ring: string; fill: string; icon: string; badge?: string }> = {
  idle: { ring: "rgba(255,255,255,0.18)", fill: "rgba(255,255,255,0.04)", icon: "rgba(255,255,255,0.85)" },
  pass: { ring: C.safe, fill: "rgba(34,197,139,0.16)", icon: C.safe, badge: "✓" },
  flag: { ring: C.amber, fill: "rgba(255,181,71,0.16)", icon: C.amber, badge: "!" },
  block: { ring: C.danger, fill: "rgba(255,93,93,0.22)", icon: C.danger, badge: "✕" },
  guard: { ring: C.sky, fill: "rgba(106,167,255,0.12)", icon: C.sky, badge: "◇" },
  dim: { ring: "rgba(255,255,255,0.08)", fill: "transparent", icon: "rgba(255,255,255,0.25)" },
};

export interface RailEvent { id: string; at: number; state: NodeState; tag?: string }

/**
 * Kamala → nine layers → money, as in the site's LayerRail. `events` switch each layer's state at
 * a frame; the wire runs from Kamala up to `cursor` (0 = Kamala … 10 = money).
 */
export function Rail({ events, cursor, money, stoppedAt, stopFrame = 0, showLines = false, width = 1760 }: {
  events: RailEvent[]; cursor: number; money: { label: string; tone: "idle" | "pass" | "block" | "safe" };
  stoppedAt?: string; stopFrame?: number; showLines?: boolean; width?: number;
}) {
  const f = useCurrentFrame();
  const col = width / 11;
  const node = Math.min(98, col * 0.62);
  const stateOf = (id: string) => {
    const evs = events.filter((e) => e.id === id && e.at <= f);
    return evs.length ? evs[evs.length - 1] : null;
  };
  const wireColor = stoppedAt && f >= stopFrame ? C.danger : C.safe;
  const moneyColor = money.tone === "idle" ? C.w18 : money.tone === "block" ? C.danger : C.safe;

  // group bands
  const bands: { group: Group; start: number; span: number }[] = [];
  RAIL.forEach((l, i) => {
    const last = bands[bands.length - 1];
    if (last && last.group === l.group) last.span++;
    else bands.push({ group: l.group, start: i + 1, span: 1 });
  });

  return (
    <div style={{ position: "relative", width, fontFamily: FONT }}>
      <div style={{ position: "relative", height: 46, marginBottom: 18 }}>
        {bands.map((b) => (
          <div key={b.group} style={{
            position: "absolute", left: b.start * col + 6, width: b.span * col - 12, top: 0, height: 42, borderRadius: 24,
            border: `2px solid ${GROUPS[b.group].color}`, color: GROUPS[b.group].color, display: "grid", placeItems: "center",
            fontSize: b.span > 1 ? 18 : 15, fontWeight: 800, letterSpacing: b.span > 1 ? 2.5 : 1, textTransform: "uppercase",
          }}>{GROUPS[b.group].label}</div>
        ))}
      </div>
      <div style={{ position: "relative", height: node + (showLines ? 190 : 150) }}>
        <div style={{ position: "absolute", left: col / 2, right: col / 2, top: node / 2 - 2, height: 4, background: C.w10, borderRadius: 2 }} />
        <div style={{ position: "absolute", left: col / 2, top: node / 2 - 2, height: 4, borderRadius: 2, background: wireColor,
          width: Math.max(0, Math.min(cursor, 10)) * col, boxShadow: `0 0 18px ${wireColor}` }} />
        {/* Kamala */}
        <NodeCol x={0} col={col} node={node} icon={UserRound} name="Kamala" sub={showLines ? "types a message" : undefined}
          st={cursor >= 0 ? ST.pass : ST.idle} active={Math.abs(cursor) < 0.5} />
        {RAIL.map((l, i) => {
          const ev = stateOf(l.id);
          const st = ST[ev?.state ?? "idle"];
          const t = ev ? rise(f, ev.at, 10) : 0;
          const stop = stoppedAt === l.id && f >= stopFrame;
          return (
            <NodeCol key={l.id} x={(i + 1) * col} col={col} node={node} icon={ICONS[l.icon]} id={l.id} name={l.name}
              sub={showLines ? l.line : undefined} st={st} groupColor={GROUPS[l.group].color} idle={!ev}
              active={Math.abs(cursor - (i + 1)) < 0.5} pulse={t} stop={stop} dim={ev?.state === "dim"}
              tag={ev && ev.tag && ev.state !== "dim" ? { text: ev.tag, color: st.ring, t } : undefined} />
          );
        })}
        {/* money */}
        <div style={{ position: "absolute", left: 10 * col, width: col, top: 0, display: "flex", flexDirection: "column", alignItems: "center" }}>
          <div style={{ width: node, height: node, borderRadius: 24, border: `3px solid ${moneyColor}`, display: "grid", placeItems: "center",
            background: money.tone === "pass" || money.tone === "block" ? moneyColor : "rgba(255,255,255,0.04)",
            boxShadow: money.tone === "safe" ? `0 0 0 10px rgba(34,197,139,0.14), 0 0 40px rgba(34,197,139,0.4)` : "none" }}>
            <IndianRupee size={node * 0.42} color={money.tone === "safe" ? C.safe : C.white} />
          </div>
          <div style={{ marginTop: 12, fontSize: 22, fontWeight: 800, color: money.tone === "safe" ? C.safe : money.tone === "block" ? C.danger : C.white, textAlign: "center" }}>{money.label}</div>
        </div>
      </div>
    </div>
  );
}

function NodeCol({ x, col, node, icon: Icon, id, name, sub, st, groupColor, idle, active, pulse = 0, stop, dim, tag }: {
  x: number; col: number; node: number; icon: LucideIcon; id?: string; name: string; sub?: string; st: (typeof ST)[NodeState];
  groupColor?: string; idle?: boolean; active: boolean; pulse?: number; stop?: boolean; dim?: boolean; tag?: { text: string; color: string; t: number };
}) {
  const scale = (active ? 1.12 : 1) + (pulse > 0 && pulse < 1 ? Math.sin(pulse * Math.PI) * 0.12 : 0);
  return (
    <div style={{ position: "absolute", left: x, width: col, top: 0, display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center" }}>
      <div style={{
        position: "relative", width: node, height: node, borderRadius: "50%", border: `3px solid ${st.ring}`, background: C.navy900,
        display: "grid", placeItems: "center", transform: `scale(${scale})`,
        boxShadow: stop ? "0 0 0 12px rgba(255,93,93,0.18), 0 0 44px rgba(255,93,93,0.55)" : active ? "0 0 30px rgba(106,167,255,0.5)" : "none",
      }}>
        <div style={{ position: "absolute", inset: 0, borderRadius: "50%", background: st.fill }} />
        <Icon size={node * 0.42} color={idle && groupColor ? groupColor : st.icon} strokeWidth={1.8} style={{ position: "relative" }} />
        {st.badge && (
          <span style={{ position: "absolute", right: -6, top: -6, width: 30, height: 30, borderRadius: "50%", background: st.ring, color: C.navy950,
            display: "grid", placeItems: "center", fontSize: 16, fontWeight: 900 }}>{st.badge}</span>
        )}
      </div>
      {id && <div style={{ marginTop: 10, fontFamily: "monospace", fontSize: 15, color: C.w50 }}>{id}</div>}
      <div style={{ marginTop: id ? 2 : 12, fontSize: 20, fontWeight: 700, color: dim ? C.w30 : C.white, lineHeight: 1.15, padding: "0 4px" }}>{name}</div>
      {sub && <div style={{ marginTop: 6, fontSize: 15, color: C.w50, lineHeight: 1.25, padding: "0 8px" }}>{sub}</div>}
      {tag && (
        <div style={{ marginTop: 10, maxWidth: col - 6, padding: "5px 10px", borderRadius: 16, background: tag.color, color: C.navy950,
          fontSize: 15, fontWeight: 800, lineHeight: 1.2, opacity: tag.t, transform: `translateY(${(1 - tag.t) * -8}px)` }}>{tag.text}</div>
      )}
    </div>
  );
}

/** Small uppercase label above a section, as on the site. */
export function Kicker({ children, color = C.sky, style }: { children: React.ReactNode; color?: string; style?: React.CSSProperties }) {
  return <div style={{ fontFamily: FONT, fontSize: 22, fontWeight: 800, letterSpacing: 5, textTransform: "uppercase", color, ...style }}>{children}</div>;
}

/** A slow push-in for a whole scene (one camera move per shot). */
export function Push({ from = 1, to = 1.04, dur, children }: { from?: number; to?: number; dur: number; children: React.ReactNode }) {
  const f = useCurrentFrame();
  const sc = interpolate(f, [0, dur], [from, to], { extrapolateRight: "clamp" });
  return <div style={{ position: "absolute", inset: 0, transform: `scale(${sc})` }}>{children}</div>;
}
