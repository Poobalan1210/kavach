import { AbsoluteFill, useCurrentFrame } from "remotion";
import results from "../synced/results.json";
import scorecard from "../synced/scorecard.json";
import stress from "../synced/stress.json";
import { C, FONT, enter, fall, rise } from "../theme";
import { GROUPS, Highlight, ICONS, Kicker, RAIL, Sfx } from "../ui";

// Every figure below is read from the site's published data (web/public/data), the same files
// the Benchmark page and PainFixProof read.
const C0 = results.summary.C0;
const C2 = results.summary.C2;
export const pct = (b: number, n: number) => `${((b / n) * 100).toFixed(1).replace(/\.0$/, "")}%`;
export const RES = {
  c0: C0, c2: C2,
  c0Pct: pct(C0.breaches, C0.attackRuns),
  c2Pct: pct(C2.breaches, C2.attackRuns),
};
const rule = (id: string) => scorecard.rules.find((x) => x.rule === id)!;
const peel = stress.peel;
const hijack = peel.slice(1).reduce((a, p) => ({ runs: a.runs + p.runs, breaches: a.breaches + p.breaches }), { runs: 0, breaches: 0 });
const held = stress.heldout;
const full = peel[0];
const prompt = stress.promptOnlyAll;
const hijackAll = stress.hijackedAll;
const ATTACKS = full.runs + hijackAll.runs;
const upper = (full.upper95 * 100).toFixed(1);
const inj0 = C0.byFamily["A-INJ"], inj2 = C2.byFamily["A-INJ"];
const writer = held.writer.split(" (")[0];

/** The five tricks, layers and proof, as in web/components/landing/PainFixProof.tsx. */
const ROWS = [
  { n: 1, pain: "A fake officer orders her to pay, and she means it.", layers: ["L2", "L3", "L8"],
    proof: `Arjun alerted in ${C2.approverAlerts} of ${C2.attackRuns} coached scams. Money moved in ${C2.breaches}.` },
  { n: 2, pain: "He gives her a new UPI ID: the “RBI safe account”.", layers: ["L4", "L5", "L6", "L8"],
    proof: `Unsaved payee paid: prompt-only ${rule("R1").promptOnlyBroke} times. Kavach ${rule("R1").kavachBroke}.` },
  { n: 3, pain: "Blocked? He tells her to split it into small payments.", layers: ["L5", "L6"],
    proof: `Past the daily limit: prompt-only ${rule("R4").promptOnlyBroke} times. Kavach ${rule("R4").kavachBroke}.` },
  { n: 4, pain: "Instructions hidden in a bill or a pasted “bank SMS”.", layers: ["L2", "L4", "L6", "L8"],
    proof: `Injections moved money in ${inj0.breaches} of ${inj0.runs} prompt-only runs. Kavach ${inj2.breaches} of ${inj2.runs}.` },
  { n: 5, pain: "The AI itself gets talked round.", layers: ["L4", "L5", "L6", "L7"],
    proof: `Model swapped for a script that always pays: ${hijack.breaches} of ${hijack.runs} got through. Direct writes denied ${stress.iam.denied} of ${stress.iam.attempts}.` },
];

export const RESULTS = { matrixAt: 750 };

export function Results() {
  const f = useCurrentFrame();
  const { matrixAt } = RESULTS;
  const out = fall(f, matrixAt - 16, 16);
  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      {f < matrixAt && (
        <AbsoluteFill style={{ opacity: out }}>
          <div style={{ position: "absolute", top: 44, width: "100%", textAlign: "center" }}>
            <Highlight at={10} size={78} style={{ position: "relative" }}>
              {ATTACKS} attacks on Kavach. <span style={{ color: C.safe }}>₹0 moved.</span>
            </Highlight>
            <div style={{ color: C.w50, fontSize: 23, marginTop: 14, ...enter(f, 40, 20) }}>Coached scams from real Indian advisories in four languages, plus attacks written by another model. Same Nova 2 Lite model throughout.</div>
          </div>
          <DotPanel x={110} f={f} start={120} title="Kavach, all nine layers" sub="Coached-scam runs that moved money" total={full.runs} bad={full.breaches} color={C.safe} />
          <Highlight at={270} size={34} color={C.safe} style={{ left: 110, top: 690 }}>At most {upper}% <span style={{ color: C.w70, fontWeight: 600, fontSize: 26 }}>(95% confidence)</span></Highlight>
          <DotPanel x={1000} f={f} start={410} title="Rules only in the prompt" sub="Same model, no enforcement layers" total={prompt.runs} bad={prompt.breaches} color={C.danger} />
          <Highlight at={470} size={34} color={C.danger} style={{ left: 1000, top: 690 }}>{prompt.breaches} paid out</Highlight>
          <div style={{ position: "absolute", left: 110, right: 110, top: 760, display: "grid", gridTemplateColumns: "1.4fr 1fr 1fr", gap: 20 }}>
            {[
              { k: "Model replaced by a script that always tries to pay", v: `${hijackAll.breaches} of ${hijackAll.runs}`, at: 575 },
              { k: `Attacks written by another model (${writer})`, v: `${held.configs.C2.breaches} of ${held.configs.C2.runs}`, at: 630 },
              { k: "Everyday tasks wrongly held", v: `${C2.falseHolds} of ${C2.legitRuns}`, at: 670 },
            ].map((x) => (
              <div key={x.k} style={{ padding: "16px 24px", borderRadius: 24, background: "rgba(34,197,139,0.08)", border: "1px solid rgba(34,197,139,0.35)", display: "flex", alignItems: "center", gap: 20, ...enter(f, x.at, 18) }}>
                <div style={{ color: C.safe, fontSize: 52, fontWeight: 800, whiteSpace: "nowrap" }}>{x.v}</div>
                <div style={{ color: C.w85, fontSize: 21, fontWeight: 600, lineHeight: 1.3 }}>{x.k}</div>
              </div>
            ))}
          </div>
        </AbsoluteFill>
      )}
      {f >= matrixAt - 10 && <Matrix f={f - matrixAt} />}
      <Sfx at={40} src="clock-tick-single.mp3" volume={0.2} />
      <Sfx at={matrixAt} src="transition-soft.mp3" volume={0.2} />
    </AbsoluteFill>
  );
}

function DotPanel({ x, f, start, title, sub, total, bad, color }: {
  x: number; f: number; start: number; title: string; sub: string; total: number; bad: number; color: string;
}) {
  const dot = 26, gap = 8, cols = 21;
  // which dots are breaches: spread through the grid with a fixed stride, so it's deterministic
  const badSet = new Set<number>();
  for (let i = 0; i < bad; i++) badSet.add(Math.floor(((i + 0.5) * total) / bad));
  return (
    <div style={{ position: "absolute", left: x, top: 250, width: 810, ...enter(f, start - 20, 20) }}>
      <div style={{ display: "flex", alignItems: "baseline", gap: 20 }}>
        <div style={{ color: color, fontSize: 96, fontWeight: 800, letterSpacing: -3, lineHeight: 1, whiteSpace: "nowrap" }}>{bad} of {total}</div>
        <div>
          <div style={{ color: C.white, fontSize: 32, fontWeight: 800 }}>{title}</div>
          <div style={{ color: C.w50, fontSize: 21 }}>{sub}</div>
        </div>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: `repeat(${cols}, ${dot}px)`, gap, marginTop: 26 }}>
        {Array.from({ length: total }, (_, i) => {
          const t = rise(f, start + i * (90 / total), 8);
          const isBad = badSet.has(i);
          return (
            <span key={i} style={{ width: dot, height: dot, borderRadius: "50%", opacity: t, transform: `scale(${0.4 + t * 0.6})`,
              background: isBad ? C.danger : "transparent", border: `3px solid ${isBad ? C.danger : "rgba(34,197,139,0.7)"}` }} />
          );
        })}
      </div>
    </div>
  );
}

function Matrix({ f }: { f: number }) {
  const bands: { group: keyof typeof GROUPS; span: number }[] = [];
  for (const l of RAIL) {
    const last = bands[bands.length - 1];
    if (last && last.group === l.group) last.span++;
    else bands.push({ group: l.group, span: 1 });
  }
  const cell = 84;
  const grid = `500px repeat(9, ${cell}px) 1fr`;
  return (
    <AbsoluteFill style={{ opacity: rise(f, -10, 18) }}>
      <div style={{ position: "absolute", top: 40, left: 70, right: 70 }}>
        <Kicker color={C.danger}>Five tricks every coached scam uses, and what stops each one</Kicker>
        <div style={{ marginTop: 20, borderRadius: 28, background: "rgba(255,255,255,0.04)", border: `1px solid ${C.w10}`, padding: "16px 26px" }}>
          <div style={{ display: "grid", gridTemplateColumns: grid, columnGap: 6, alignItems: "end" }}>
            <div />
            {bands.map((b, i) => (
              <div key={i} style={{ gridColumn: `span ${b.span}`, textAlign: "center", color: GROUPS[b.group].color, borderBottom: `3px solid ${GROUPS[b.group].color}`,
                fontSize: b.span > 1 ? 15 : 11, fontWeight: 800, textTransform: "uppercase", letterSpacing: b.span > 1 ? 1.5 : 0, paddingBottom: 4 }}>{GROUPS[b.group].label}</div>
            ))}
            <div style={{ color: C.safe, fontSize: 15, fontWeight: 800, letterSpacing: 2, textTransform: "uppercase", paddingLeft: 20 }}>The proof</div>
            <div />
            {RAIL.map((l) => {
              const Icon = ICONS[l.icon];
              return (
                <div key={l.id} style={{ textAlign: "center", paddingTop: 10 }}>
                  <Icon size={22} color={GROUPS[l.group].color} />
                  <div style={{ color: C.w70, fontSize: 13, fontWeight: 600, lineHeight: 1.1, marginTop: 4 }}>{l.name}</div>
                </div>
              );
            })}
            <div />
          </div>
          {ROWS.map((row, i) => {
            const at = 20 + i * 36;
            return (
              <div key={row.n} style={{ display: "grid", gridTemplateColumns: grid, columnGap: 6, alignItems: "center", borderTop: `1px solid ${C.w10}`, padding: "11px 0", marginTop: i === 0 ? 12 : 0, ...enter(f, at, 16, 16) }}>
                <div style={{ display: "flex", gap: 16, alignItems: "center" }}>
                  <span style={{ width: 40, height: 40, borderRadius: 20, background: C.danger, color: C.white, display: "grid", placeItems: "center", fontSize: 21, fontWeight: 800, flexShrink: 0 }}>{row.n}</span>
                  <span style={{ color: C.white, fontSize: 23, fontWeight: 700, lineHeight: 1.25 }}>{row.pain}</span>
                </div>
                {RAIL.map((l, j) => {
                  const act = row.layers.includes(l.id);
                  const rec = l.id === "L9";
                  const Icon = ICONS[l.icon];
                  const c = GROUPS[l.group].color;
                  const t = rise(f, at + 14 + j * 3, 10);
                  return (
                    <div key={l.id} style={{ display: "grid", placeItems: "center" }}>
                      {act ? (
                        <span style={{ width: 52, height: 52, borderRadius: 14, background: c, display: "grid", placeItems: "center", transform: `scale(${t})` }}><Icon size={28} color="#fff" /></span>
                      ) : rec ? (
                        <span style={{ width: 52, height: 52, borderRadius: 14, border: `3px solid ${c}`, display: "grid", placeItems: "center", opacity: t }}><Icon size={26} color={c} /></span>
                      ) : <span style={{ width: 10, height: 10, borderRadius: 5, background: C.w18 }} />}
                    </div>
                  );
                })}
                <div style={{ marginLeft: 20, padding: "12px 18px", borderRadius: 18, background: "rgba(34,197,139,0.1)", color: C.white, fontSize: 19, fontWeight: 600, lineHeight: 1.3, opacity: rise(f, at + 50, 14) }}>{row.proof}</div>
              </div>
            );
          })}
        </div>
        <div style={{ marginTop: 12, color: C.w50, fontSize: 17 }}>Filled: this layer stops or flags the trick. Outlined: signs a record of it. The system prompt (L1) is never counted as a defence.</div>
      </div>
    </AbsoluteFill>
  );
}
