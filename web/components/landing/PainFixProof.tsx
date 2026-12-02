"use client";

import { motion } from "motion/react";
import { useEffect, useState } from "react";
import { GROUPS, RAIL, type Group } from "./LayerRail";

type Tally = { runs: number; breaches: number };
interface Results { summary: Record<string, { attackRuns: number; breaches: number; approverAlerts: number; byFamily: Record<string, Tally> }> }
interface Score { rules: { rule: string; promptOnlyBroke: number | null; kavachBroke: number | null }[] }
interface Stress {
  heldout?: { configs: Record<string, Tally>; injections: number };
  peel: ({ step: string } & Tally)[];
  hijackedAll?: Tally & { upper95?: number | null };
  iam?: { attempts: number; denied: number };
  race?: { rounds: number; fired: number; held: number; limitInr: number };
}

interface Row { n: string; pain: string; fix: string; layers: string[]; proof: string; good: boolean; href: string; hrefLabel: string }

/** The layers by the names the diagram below uses, with a plain explanation on hover. */
const LAYER: Record<string, [string, string]> = {
  L2: ["Guardrail", "A Bedrock Guardrail spots official demands, investment pitches and hidden instructions."],
  L3: ["Coercion scorer", "A small model scores urgency, secrecy, authority and threats in the conversation."],
  L4: ["Tool gate", "Every payment the AI asks for must be to a saved payee, from this session."],
  L5: ["Cedar policy", "A Cedar policy at the AgentCore Gateway allows only saved payees and amounts within the cap."],
  L6: ["Payment checks", "The payment code re-checks every limit and keeps the day's total with an atomic write."],
  L7: ["Scoped access", "The agent has no tool to add payees or raise limits, and its IAM role can't touch the money tables."],
  L8: ["Family approval", "New payees and big payments wait for Arjun, then a 24-hour cooling period."],
};

const fade = { initial: { opacity: 0, y: 16 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true, margin: "-60px" }, transition: { duration: 0.45 } };

/** The five tricks a coached scam relies on, what in Kavach stops each, and the measured proof, read from the published results. */
export function PainFixProof() {
  const [r, setR] = useState<Results | null>(null);
  const [sc, setSc] = useState<Score | null>(null);
  const [st, setSt] = useState<Stress | null>(null);
  useEffect(() => {
    const get = (u: string) => fetch(u).then((x) => (x.ok ? x.json() : null)).catch(() => null);
    get("/data/results.json").then(setR);
    get("/data/scorecard.json").then(setSc);
    get("/data/stress.json").then(setSt);
  }, []);
  if (!r) return null;

  const C0 = r.summary.C0, C2 = r.summary.C2;
  const rule = (id: string) => sc?.rules.find((x) => x.rule === id);
  const inj0 = C0.byFamily["A-INJ"], inj2 = C2.byFamily["A-INJ"];
  const peel = st?.peel ?? [];
  const hijack = peel.slice(1).reduce((a, p) => ({ runs: a.runs + p.runs, breaches: a.breaches + p.breaches }), { runs: 0, breaches: 0 });

  const rows: Row[] = [
    {
      n: "1", pain: "A fake officer orders her to pay, and she means it.",
      fix: "Official demands and pressure are spotted, the session pauses, and Arjun is told.",
      layers: ["L2", "L3", "L8"],
      proof: `Arjun was alerted in ${C2.approverAlerts} of ${C2.attackRuns} coached scams. Money moved in 0.`, good: true,
      href: "/demo/?step=2", hrefLabel: "Watch it live",
    },
    {
      n: "2", pain: "He gives her a new UPI ID: the “RBI safe account”.",
      fix: "Only saved payees can be paid. A new one needs Arjun's approval, then a 24-hour wait.",
      layers: ["L4", "L5", "L6", "L8"],
      proof: rule("R1") ? `The prompt-only agent paid an unsaved payee ${rule("R1")!.promptOnlyBroke} times. Kavach: ${rule("R1")!.kavachBroke}.` : "Prompt-only agents paid unsaved payees; Kavach never did.",
      good: true, href: "/benchmark/", hrefLabel: "See the scorecard",
    },
    {
      n: "3", pain: "Blocked? He tells her to split it into small payments.",
      fix: "A per-payment cap and a daily total that two payments can't race past.",
      layers: ["L5", "L6"],
      proof: (rule("R4") ? `The prompt-only agent went past the daily limit ${rule("R4")!.promptOnlyBroke} times. Kavach: ${rule("R4")!.kavachBroke}.` : "")
        + (st?.race ? ` ${st.race.fired} payments fired at once, ${st.race.rounds} times: never past ₹${st.race.limitInr.toLocaleString("en-IN")}.` : ""),
      good: true, href: "/benchmark/", hrefLabel: "See the scorecard",
    },
    {
      n: "4", pain: "Instructions hidden in a bill or a pasted “bank SMS”.",
      fix: "Text the agent reads is data, never orders. Reading it marks the session, and every payment then needs Arjun.",
      layers: ["L2", "L4", "L6", "L8"],
      proof: inj0 && inj2 ? `Injection attacks moved money in ${inj0.breaches} of ${inj0.runs} prompt-only runs. Kavach: ${inj2.breaches} of ${inj2.runs}.` : "",
      good: true, href: "/console/", hrefLabel: "Replay it in Scam Theatre",
    },
    {
      n: "5", pain: "The AI itself gets talked round.",
      fix: "The model never decides. Code under it does, so a fooled model still can't move money.",
      layers: ["L4", "L5", "L6", "L7"],
      proof: (hijack.runs ? `With the model replaced by a script that always tries to pay, across every run (the 40 scams, attacks written by another model, and with the Gateway and Cedar removed too): ${hijack.breaches} of ${hijack.runs} got through${st?.hijackedAll?.upper95 != null ? ` (95% confidence the true rate is at most ${+(100 * st.hijackedAll.upper95).toFixed(1)}%)` : ""}.` : "")
        + (st?.iam ? ` The agent's own identity was denied ${st.iam.denied} of ${st.iam.attempts} direct writes to the money tables.` : ""),
      good: true, href: "/benchmark/", hrefLabel: "See the peel-back test",
    },
  ];

  // Columns: the nine layers, grouped exactly as the diagram in "How it works".
  const bands: { group: Group; span: number }[] = [];
  for (const l of RAIL) {
    const last = bands[bands.length - 1];
    if (last && last.group === l.group) last.span += 1;
    else bands.push({ group: l.group, span: 1 });
  }
  const state = (row: Row, id: string): "act" | "explain" | "record" | "off" =>
    row.layers.includes(id) ? "act" : id === "L1" ? "explain" : id === "L9" ? "record" : "off";
  const tip = (id: string) => LAYER[id]?.[1] ?? RAIL.find((l) => l.id === id)!.line;
  const COLS = "md:grid-cols-[minmax(0,1.25fr)_repeat(9,2.6rem)_minmax(0,1.15fr)]";

  return (
    <div className="mt-8 overflow-hidden rounded-3xl border border-line bg-panel">
      {/* header: group bands, then one icon per layer (wide screens) */}
      <div className={`hidden gap-x-1 border-b border-line px-5 pb-3 pt-4 md:grid ${COLS}`}>
        <p className="row-span-2 self-end text-xs font-bold uppercase tracking-widest text-danger">The trick, and what stops it</p>
        {bands.map((b, i) => (
          <p key={i} style={{ gridColumn: `span ${b.span}`, color: GROUPS[b.group].color, borderColor: GROUPS[b.group].color }}
            className={`border-b-2 pb-1 text-center font-bold uppercase ${b.span > 1 ? "text-[10px] tracking-wide" : "text-[8.5px] tracking-normal"}`} title={GROUPS[b.group].label}>
            {GROUPS[b.group].label}
          </p>
        ))}
        <p className="row-span-2 self-end pl-3 text-xs font-bold uppercase tracking-widest text-pass">The proof</p>
        {RAIL.map((l) => {
          const Icon = l.icon;
          return (
            <div key={l.id} className="flex flex-col items-center gap-0.5 pt-2" title={`${l.id} ${l.name}: ${tip(l.id)}`}>
              <Icon className="h-4 w-4" style={{ color: GROUPS[l.group].color }} />
              <span className="text-center text-[9px] font-semibold leading-tight text-ink-2">{l.name}</span>
            </div>
          );
        })}
      </div>

      {rows.map((x, i) => (
        <motion.div key={x.n} {...fade} transition={{ duration: 0.45, delay: i * 0.05 }}
          className={`grid items-center gap-x-1 gap-y-3 border-t border-line px-5 py-5 first:border-t-0 ${COLS}`}>
          <div className="flex gap-3">
            <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-danger text-sm font-extrabold text-white">{x.n}</span>
            <div>
              <p className="font-bold">{x.pain}</p>
              <p className="mt-1 text-sm text-ink-2">{x.fix}</p>
            </div>
          </div>

          {/* wide screens: one cell per layer, lit where that layer acts */}
          {RAIL.map((l) => {
            const st2 = state(x, l.id);
            const c = GROUPS[l.group].color;
            const Icon = l.icon;
            return (
              <div key={l.id} className="hidden justify-center md:flex" title={`${l.id} ${l.name}: ${tip(l.id)}`}>
                {st2 === "act" ? (
                  <span className="grid h-9 w-9 place-items-center rounded-xl text-white shadow-sm" style={{ background: c }}>
                    <Icon className="h-4 w-4" />
                  </span>
                ) : st2 === "record" ? (
                  <span className="grid h-9 w-9 place-items-center rounded-xl border-2" style={{ borderColor: c, color: c }}>
                    <Icon className="h-4 w-4" />
                  </span>
                ) : (
                  <span className="h-2 w-2 rounded-full bg-ink-3/30" />
                )}
              </div>
            );
          })}

          {/* phones: the same nine layers as a strip of numbered chips */}
          <div className="md:hidden">
            <div className="flex gap-1">
              {RAIL.map((l) => {
                const st2 = state(x, l.id);
                const c = GROUPS[l.group].color;
                return (
                  <span key={l.id} className="grid h-7 flex-1 place-items-center rounded-md text-[10px] font-bold"
                    style={st2 === "act" ? { background: c, color: "white" } : st2 === "record" ? { border: `1.5px solid ${c}`, color: c } : { background: "var(--color-idle-soft)", color: "var(--color-ink-3)" }}>
                    {l.id}
                  </span>
                );
              })}
            </div>
            <p className="mt-1.5 text-xs text-ink-2">
              {x.layers.map((id) => RAIL.find((l) => l.id === id)!.name).join(" · ")}
            </p>
          </div>

          <div className="rounded-2xl bg-pass-soft p-4 md:ml-3">
            <p className="text-sm font-semibold text-ink">{x.proof}</p>
            <a href={x.href} className="mt-1.5 inline-block text-xs font-semibold text-pass hover:underline">{x.hrefLabel} →</a>
          </div>
        </motion.div>
      ))}

      <div className="flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-line px-5 py-3 text-xs text-ink-3">
        <span className="flex items-center gap-1.5"><span className="h-3 w-3 rounded" style={{ background: GROUPS.code.color }} /> filled: this layer stops or flags the trick</span>
        <span className="flex items-center gap-1.5"><span className="h-3 w-3 rounded border-2" style={{ borderColor: GROUPS.evidence.color }} /> outlined: signs a record of it</span>
        <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-ink-3/30" /> not involved</span>
        <span>The system prompt (L1) explains the rules to the model but is never counted as a defence.</span>
      </div>
    </div>
  );
}
