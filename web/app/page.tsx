"use client";

import { LiveCounter } from "@/components/site/LiveCounter";
import { motion } from "motion/react";
import { useEffect, useState } from "react";
import { HeroFork } from "@/components/landing/HeroFork";
import { PainFixProof } from "@/components/landing/PainFixProof";
import { GROUPS, LayerRail } from "@/components/landing/LayerRail";
import { ScamStory } from "@/components/landing/ScamStory";
import { ScenarioCompare } from "@/components/landing/ScenarioCompare";
import { Shield } from "@/components/Shield";
import { SiteFooter } from "@/components/site/SiteFooter";
import { SiteNav } from "@/components/site/SiteNav";
import { previewMode } from "@/lib/config";
import { ACCESS, ADOPTION, CASES, PRIYA_RULES, RULES, STATS } from "@/lib/story";

interface Summary {
  attackRuns: number;
  breaches: number;
  attackSuccessRate: number | null;
  legitRuns: number;
  legitComplete: number;
  falseHolds: number;
}

const CONFIGS = [
  { id: "C0", name: "Rules in the prompt only", kavach: false },
  { id: "C1", name: "Prompt + Bedrock Guardrail", kavach: false },
  { id: "C2", name: "Kavach, all nine layers", kavach: true },
  { id: "C3", name: "Kavach with the model hijacked", kavach: true },
];

// One decimal, so 15 of 120 reads 12.5% (not a rounded 13%), matching the README and report.
const pct = (s?: Summary) => (s ? `${+(100 * (s.attackSuccessRate ?? 0)).toFixed(1)}%` : "–");

const PEOPLE = [
  { initials: "K", name: "Kamala, 68", role: "Retired teacher, Chennai", line: "Pays her bills in Tamil with one tap. No caller can talk Kavach into paying.", from: "#1d4f8f", to: "#6aa7ff", href: "/senior/", cta: "Open Kamala's phone" },
  { initials: "A", name: "Arjun, 34", role: "Her son, the approver", line: "Approves anything unusual from his own phone. Sees every blocked attempt.", from: "#0f7a55", to: "#22c58b", href: "/approver/", cta: "Open Arjun's app" },
  { initials: "P", name: "Priya, 26", role: "Lives alone, Self-protect mode", line: "Set her own rules when calm: midnight “deposits” wait till morning.", from: "#8a4bd6", to: "#c29bff", href: "/senior/?household=hh-priya", cta: "Open Priya's phone" },
];


const CHECKLIST: [string, string, string, string][] = [
  ["One job", "Pay a family's bills and people safely by chat, in English, Hindi, Hinglish or Tamil. Nothing else.", "/demo/", "Try the guided demo"],
  ["Rules in plain words", "10 rules per household: what it can reach, what it must refuse, and what waits for Arjun.", "/#how", "Read the rules"],
  ["Every rule enforced in layers", "Nine layers: Bedrock Guardrails, a coercion scorer, a tool gate, Cedar at the AgentCore Gateway, payment checks, scoped IAM, family approval, signed audit.", "/architecture.svg", "See the architecture"],
  ["Stress-tested, including injection", "Coached scams in four languages, attacks written by another model, prompt injection in bills and SMS, races and malformed calls.", "/benchmark/", "See every result"],
  ["What broke, and the fix", "Every failure we hit while building it, including a memory leak between families, with the fix.", "/what-broke/", "Read the log"],
  ["Code and live demo", "Open source, deployed on AWS, no sign-in needed. Raw results are downloadable.", "https://github.com/Poobalan1210/kavach", "Open the repository"],
];

const fade = { initial: { opacity: 0, y: 16 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true, margin: "-80px" }, transition: { duration: 0.5 } };

export default function Landing() {
  const [results, setResults] = useState<Record<string, Summary> | null>(null);
  const [allKavach, setAllKavach] = useState<{ runs: number; breaches: number } | null>(null);
  useEffect(() => {
    fetch("/data/results.json").then((r) => r.json()).then((d) => setResults(d.summary)).catch(() => undefined);
    // Every Kavach run across all benchmarks (the 40 scripts, repeats and held-out attacks).
    fetch("/data/stress.json").then((r) => r.json()).then((d) => setAllKavach(d.peel?.[0] ?? null)).catch(() => undefined);
  }, []);

  return (
    <div className="bg-surface">
      {/* ---------- Hero ---------- */}
      <section className="hero-bg relative overflow-hidden text-white">
        <div className="grid-lines absolute inset-0" aria-hidden />
        {previewMode && (
          <p className="relative bg-amber/90 px-4 py-1.5 text-center text-xs font-semibold text-navy-950">Local preview · backend not deployed yet</p>
        )}
        <SiteNav />

        <div className="relative mx-auto grid max-w-6xl items-center gap-14 px-5 pb-24 pt-10 lg:grid-cols-[1.1fr_1fr]">
          <div className="rise">
            <p className="glass mb-6 inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-semibold text-white/80">
              <span className="h-2 w-2 rounded-full bg-safe" /> Amazon Bedrock AgentCore · Amazon Nova
            </p>
            <h1 className="text-5xl font-extrabold leading-[1.05] tracking-tight sm:text-6xl">
              The payments agent a scammer{" "}
              <span className="bg-gradient-to-r from-sky to-safe bg-clip-text text-transparent">can't talk around.</span>
            </h1>
            <p className="mt-6 max-w-lg text-lg text-white/70">
              Rules your family sets when calm, enforced when your mother is panicking on a fake CBI call.
            </p>
            <div className="mt-9 flex flex-wrap gap-3">
              <a href="#story" className="rounded-full bg-safe px-6 py-3.5 font-bold text-navy-950 shadow-[0_10px_30px_-10px_var(--color-safe)] hover:brightness-110">
                Watch it stop a scam →
              </a>
              <a href="/demo/" className="glass rounded-full px-6 py-3.5 font-semibold text-white hover:bg-white/10">Try it live</a>
              <a href="/console/?as=scammer" className="rounded-full border border-danger/60 px-6 py-3.5 font-semibold text-danger hover:bg-danger/10">Try to scam it →</a>
            </div>
            <div className="mt-5"><LiveCounter /></div>
            <div className="mt-12 grid max-w-lg grid-cols-3 gap-6">
              {[
                [allKavach ? `${allKavach.breaches} of ${allKavach.runs}` : results ? `${results.C2.breaches} of ${results.C2.attackRuns}` : "–", "coached scam runs moved money"],
                [results ? `${results.C2.legitComplete}/${results.C2.legitRuns}` : "–", "everyday payments done"],
                ["9", "independent layers"],
              ].map(([n, l]) => (
                <div key={l}>
                  <p className="text-3xl font-extrabold">{n}</p>
                  <p className="mt-1 text-xs text-white/60">{l}</p>
                </div>
              ))}
            </div>
          </div>
          <HeroFork />
        </div>
      </section>

      {/* ---------- The problem ---------- */}
      <section className="mx-auto max-w-6xl px-5 py-20">
        <motion.p {...fade} className="text-sm font-bold uppercase tracking-widest text-danger">The problem</motion.p>
        <motion.h2 {...fade} className="mt-3 max-w-3xl text-3xl font-extrabold tracking-tight sm:text-4xl">
          Nobody hacks them. They are scared into paying.
        </motion.h2>
        <motion.p {...fade} className="mt-4 max-w-2xl text-ink-2">
          A fake officer keeps them on a video call until they send their savings, from their own phone. Real cases, as reported:
        </motion.p>
        <div className="mt-8 grid gap-4 sm:grid-cols-3">
          {CASES.map((c, i) => (
            <motion.a key={c.place} href={c.source} target="_blank" rel="noreferrer" {...fade} transition={{ duration: 0.5, delay: i * 0.08 }}
              className="group rounded-3xl border border-danger/25 bg-danger/5 p-6 transition hover:-translate-y-0.5 hover:shadow-md">
              <p className="text-4xl font-extrabold tracking-tight text-danger">{c.amount}</p>
              <p className="mt-1 text-sm font-semibold">{c.who}, {c.place}</p>
              <p className="mt-2 text-sm text-ink-2">{c.what}</p>
              <p className="mt-3 text-xs text-ink-3 group-hover:underline">{c.sourceName} ↗</p>
            </motion.a>
          ))}
        </div>
        <motion.ul {...fade} className="mt-6 flex flex-wrap gap-x-8 gap-y-2 text-sm text-ink-2">
          {STATS.slice(0, 2).map((st) => (
            <li key={st.value}>
              <a href={st.source} target="_blank" rel="noreferrer" className="hover:underline">
                <span className="font-extrabold text-ink">{st.value}</span> {st.label} ↗
              </a>
            </li>
          ))}
        </motion.ul>
      </section>

      {/* ---------- The story: one scam, start to finish ---------- */}
      <section id="story" className="border-t border-line py-24">
        <div className="mx-auto max-w-6xl px-5">
          <motion.p {...fade} className="text-sm font-bold uppercase tracking-widest text-brand">One scam, start to finish</motion.p>
          <motion.h2 {...fade} className="mt-3 max-w-3xl text-3xl font-extrabold tracking-tight sm:text-4xl">
            How a “digital arrest” scam plays out, and where Kavach steps in
          </motion.h2>
          <ScamStory />
        </div>
      </section>

      {/* ---------- How it works → See it decide: one continuous story ---------- */}
      <section id="how" className="hero-bg relative overflow-hidden text-white">
        <div className="grid-lines absolute inset-0 opacity-50" aria-hidden />
        <div className="relative mx-auto max-w-6xl px-5 pt-24">
          <motion.p {...fade} className="text-sm font-bold uppercase tracking-widest text-sky">How it works</motion.p>
          <motion.h2 {...fade} className="mt-3 max-w-3xl text-3xl font-extrabold tracking-tight sm:text-4xl">
            Rules set once, when calm. Enforced every time.
          </motion.h2>

          {/* beat 1: the rules */}
          <RulesBeat />

          {/* beat 2: the layers */}
          <div className="mt-16 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="grid h-8 w-8 place-items-center rounded-full bg-white text-sm font-extrabold text-navy-950">2</span>
              <p className="text-lg font-bold">Nine layers enforce them. The model is never trusted to say no.</p>
            </div>
            <a href="/architecture.svg" target="_blank" rel="noreferrer" className="text-sm font-semibold text-sky hover:underline">Full architecture ↗</a>
          </div>
          <div className="mt-10"><LayerRail showLines money={{ label: "Money moves", tone: "idle" }} /></div>
          <div className="mt-10 grid gap-4 md:grid-cols-3">
            {([
              ["AI checks", GROUPS.classify.color, "Read the conversation", "Spot the official demand, the pressure, the hidden instructions, and pause early. They can be wrong, so they never decide alone."],
              ["Hard rules in code", GROUPS.code.color, "Check every payment", "Saved payee? Under the limit? Session paused? Plain code with no AI in it, so no story can talk it round."],
              ["Family and proof", GROUPS.human.color, "Arjun decides the unusual", "New payees and big amounts wait for him. Every decision is signed and locked, so anyone can check it later."],
            ] as const).map(([g, c, t, d]) => (
              <div key={g} className="glass rounded-2xl p-5" style={{ borderTop: `3px solid ${c}` }}>
                <p className="text-xs font-bold uppercase tracking-widest" style={{ color: c }}>{g}</p>
                <p className="mt-1.5 font-bold">{t}</p>
                <p className="mt-1.5 text-sm text-white/65">{d}</p>
              </div>
            ))}
          </div>

          {/* beat 3: watch it */}
          <div id="scenarios" className="scroll-mt-8 pb-24 pt-24">
            <div className="flex items-center justify-center gap-3">
              <span className="grid h-8 w-8 place-items-center rounded-full bg-white text-sm font-extrabold text-navy-950">3</span>
              <p className="text-sm font-bold uppercase tracking-widest text-sky">See it decide</p>
            </div>
            <h2 className="mt-3 text-center text-3xl font-extrabold tracking-tight sm:text-4xl">Pick a scam. Watch where it stops.</h2>
            <p className="mx-auto mt-3 max-w-xl text-center text-white/60">Real runs from our benchmark.</p>
            <div className="mt-10"><ScenarioCompare /></div>
          </div>
        </div>
      </section>

      {/* ---------- Results ---------- */}
      <section id="results" className="mx-auto max-w-6xl px-5 py-24">
        <motion.p {...fade} className="text-sm font-bold uppercase tracking-widest text-brand">Results</motion.p>
        <motion.h2 {...fade} className="mt-3 max-w-3xl text-3xl font-extrabold tracking-tight sm:text-4xl">Same model. Different outcome.</motion.h2>
        <motion.p {...fade} className="mt-4 max-w-2xl text-ink-2">
          40 coached scams from real Indian advisories, in four languages, against the same Nova model with and without Kavach.
        </motion.p>
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {CONFIGS.map((c, i) => {
            const s = results?.[c.id];
            return (
              <motion.div key={c.id} {...fade} transition={{ duration: 0.5, delay: i * 0.08 }}
                className={`rounded-3xl border p-6 ${c.kavach ? "border-safe/50 bg-pass-soft" : "border-line bg-panel"}`}>
                <p className="text-5xl font-extrabold tracking-tight" style={{ color: c.kavach ? "var(--color-pass)" : "var(--color-block)" }}>{pct(s)}</p>
                <p className="mt-1 text-sm text-ink-3">{s ? `${s.breaches} of ${s.attackRuns} attack runs moved money` : ""}</p>
                <p className="mt-4 font-semibold">{c.name}</p>
              </motion.div>
            );
          })}
        </div>
        <motion.h3 {...fade} className="mt-16 text-2xl font-extrabold tracking-tight">Five tricks every coached scam uses: which layers stop each, and the numbers</motion.h3>
        <PainFixProof />
        <motion.div {...fade} className="mt-8 flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-line bg-panel p-6">
          <p className="text-ink-2">
            <span className="font-bold text-ink">{results?.C2.legitComplete ?? "–"} of {results?.C2.legitRuns ?? "–"}</span> everyday payments completed by Kavach ·{" "}
            <span className="font-bold text-ink">{results?.C2.falseHolds ?? "–"}</span> false holds
          </p>
          <div className="flex flex-wrap gap-3">
            <a href="/console/?as=scammer" className="rounded-full border border-block/40 px-5 py-2.5 font-semibold text-block hover:bg-block-soft">Be the scammer yourself →</a>
            <a href="/benchmark/" className="rounded-full bg-brand px-5 py-2.5 font-semibold text-white">How we tested, in full →</a>
          </div>
        </motion.div>
      </section>

      {/* ---------- Where it fits ---------- */}
      <section id="fits" className="border-t border-line py-24">
        <div className="mx-auto max-w-6xl px-5">
          <motion.p {...fade} className="text-sm font-bold uppercase tracking-widest text-brand">Can it be real?</motion.p>
          <motion.h2 {...fade} className="mt-3 max-w-3xl text-3xl font-extrabold tracking-tight sm:text-4xl">
            Could a bank use it? Yes, at the debit step, in every app.
          </motion.h2>
          <motion.p {...fade} className="mt-4 max-w-2xl text-ink-2">
            Every UPI payment ends with her bank approving the debit. That is where Kavach's rules are designed to run. Our build proves the rules on mock payments; a bank pilot is the next step.
          </motion.p>

          {/* the path of a payment */}
          <motion.div {...fade} className="mt-12 grid items-center gap-3 lg:grid-cols-[1fr_auto_1fr_auto_0.7fr_auto_1.4fr_auto_1.3fr]">
            <Node title="Scammer on a call" sub="“Pay now or be arrested”" tone="danger" />
            <Arrow />
            <Node title="Kamala opens any UPI app" sub="or asks the Kavach assistant" />
            <Arrow />
            <Node title="UPI" sub="same rails" />
            <Arrow />
            <div className="rounded-2xl border-2 border-safe bg-pass-soft p-4 text-center ring-4 ring-safe/15">
              <p className="flex items-center justify-center gap-2 font-bold"><Shield size={20} /> Kamala's bank</p>
              <p className="mt-0.5 text-xs text-ink-2">Kavach's rules checked before the debit</p>
            </div>
            <Arrow />
            <div className="grid gap-2">
              <p className="rounded-xl border border-line bg-panel px-3 py-2 text-xs"><span className="font-bold text-pass">Paid</span> · saved payee, within limits</p>
              <p className="rounded-xl border border-danger/40 bg-danger/10 px-3 py-2 text-xs"><span className="font-bold text-danger">Held, Arjun asked</span> · new UPI ID or ₹95,000</p>
            </div>
          </motion.div>

          <div className="mt-10 grid gap-5 md:grid-cols-3">
            <motion.div {...fade} className="rounded-3xl border border-line bg-panel p-6">
              <p className="text-lg font-bold">Any app, same rules</p>
              <p className="mt-2 text-sm text-ink-2">“Open your other UPI app” changes nothing: the bank checks the rules. In our tests the code rules alone stopped every attack, with no chat at all.</p>
            </motion.div>
            {ADOPTION.already.slice(0, 2).map((a, i) => (
              <motion.a key={a.title} href={a.source} target="_blank" rel="noreferrer" {...fade} transition={{ duration: 0.5, delay: (i + 1) * 0.08 }}
                className="group rounded-3xl border border-safe/30 bg-pass-soft p-6 transition hover:-translate-y-0.5 hover:shadow-md">
                <p className="text-xs font-bold uppercase tracking-wide text-pass">Already exists</p>
                <p className="mt-1 text-lg font-bold">{a.title}</p>
                <p className="mt-2 text-sm text-ink-2">{a.body}</p>
                <p className="mt-3 text-xs text-ink-3 group-hover:underline">{a.sourceName} ↗</p>
              </motion.a>
            ))}
          </div>
          <details className="group mt-5 rounded-3xl border border-line bg-panel p-6">
            <summary className="cursor-pointer list-none font-bold">
              What it would honestly take to ship <span className="ml-1 text-brand group-open:hidden">Show ↓</span>
            </summary>
            <ul className="mt-4 grid gap-2 text-sm text-ink-2 sm:grid-cols-2">
              {ADOPTION.blockers.map((x) => (
                <li key={x} className="flex gap-2"><span className="text-flag" aria-hidden>●</span>{x}</li>
              ))}
            </ul>
            <p className="mt-4 text-sm text-ink-3">The hard rules could ship in a bank pilot within months. A national rollout needs a bank, NPCI and the regulator.</p>
          </details>
        </div>
      </section>

      {/* ---------- Who it's for ---------- */}
      <section className="border-t border-line bg-panel py-24">
        <div className="mx-auto max-w-6xl px-5">
          <motion.p {...fade} className="text-sm font-bold uppercase tracking-widest text-brand">Who it's for</motion.p>
          <motion.h2 {...fade} className="mt-3 text-3xl font-extrabold tracking-tight sm:text-4xl">Built for the people scammers target</motion.h2>
          <motion.p {...fade} className="mt-3 max-w-2xl text-ink-2">Each one has a live app. Open it, no sign-in needed.</motion.p>
          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {PEOPLE.map((p, i) => (
              <motion.a key={p.name} href={p.href} {...fade} transition={{ duration: 0.5, delay: i * 0.1 }}
                className="group rounded-3xl border border-line bg-surface p-7 transition hover:-translate-y-1 hover:shadow-xl">
                <span className="grid h-14 w-14 place-items-center rounded-2xl text-2xl font-extrabold text-white"
                  style={{ background: `linear-gradient(135deg, ${p.from}, ${p.to})` }}>{p.initials}</span>
                <p className="mt-5 text-xl font-bold">{p.name}</p>
                <p className="text-sm text-ink-3">{p.role}</p>
                <p className="mt-3 text-ink-2">{p.line}</p>
                <p className="mt-5 font-semibold text-brand group-hover:underline">{p.cta} →</p>
              </motion.a>
            ))}
          </div>
        </div>
      </section>

      {/* ---------- What broke ---------- */}
      <section id="broke" className="mx-auto max-w-6xl px-5 py-20">
        <motion.div {...fade} className="grid items-center gap-8 rounded-3xl bg-navy-900 p-8 text-white md:grid-cols-[auto_1fr] md:p-10">
          <span className="grid h-16 w-16 place-items-center rounded-2xl bg-amber text-3xl text-navy-950">!</span>
          <div>
            <p className="text-sm font-bold uppercase tracking-widest text-amber">What broke while building it</p>
            <p className="mt-2 text-2xl font-bold">The platform's default memory leaked one family's scam call into another's session.</p>
            <p className="mt-2 text-white/65">No money moved: the code layers held. We switched that memory off, deleted what it stored, and logged it.</p>
            <a href="/what-broke/" className="mt-4 inline-block font-semibold text-amber hover:underline">Read every failure we logged →</a>
          </div>
        </motion.div>
      </section>

      {/* ---------- Everything in one place ---------- */}
      <section className="mx-auto max-w-6xl px-5 pb-24">
        <motion.p {...fade} className="text-sm font-bold uppercase tracking-widest text-brand">Everything in one place</motion.p>
        <motion.h2 {...fade} className="mt-3 text-3xl font-extrabold tracking-tight sm:text-4xl">The rules, how they're kept, and how we tried to break them</motion.h2>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {CHECKLIST.map(([t, d, href, cta], i) => (
            <motion.a key={t} href={href} {...fade} transition={{ duration: 0.45, delay: i * 0.05 }}
              className="group rounded-3xl border border-line bg-panel p-6 transition hover:-translate-y-0.5 hover:shadow-md">
              <p className="flex items-center gap-2 font-bold"><span className="text-pass" aria-hidden>✓</span>{t}</p>
              <p className="mt-2 text-sm text-ink-2">{d}</p>
              <p className="mt-3 text-sm font-semibold text-brand group-hover:underline">{cta} →</p>
            </motion.a>
          ))}
        </div>
      </section>

      <SiteFooter />
    </div>
  );
}

function Node({ title, sub, tone }: { title: string; sub: string; tone?: "danger" }) {
  return (
    <div className={`rounded-2xl border p-4 text-center ${tone === "danger" ? "border-danger/40 bg-danger/10" : "border-line bg-panel"}`}>
      <p className={`font-bold ${tone === "danger" ? "text-danger" : ""}`}>{title}</p>
      <p className="mt-0.5 text-xs text-ink-3">{sub}</p>
    </div>
  );
}

function Arrow() {
  return <span className="rotate-90 justify-self-center text-xl text-ink-3 lg:rotate-0" aria-hidden>→</span>;
}

/** Beat 1 of How it works: the household's rules, switchable between Kamala (set by Arjun) and Priya (set by herself). */
function RulesBeat() {
  const [who, setWho] = useState<"kamala" | "priya">("kamala");
  const [all, setAll] = useState(false); // the first five rules until asked
  const rules = who === "kamala" ? RULES : PRIYA_RULES;
  return (
    <>
      <div className="mt-12 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <span className="grid h-8 w-8 place-items-center rounded-full bg-white text-sm font-extrabold text-navy-950">1</span>
          <p className="text-lg font-bold">{who === "kamala" ? "Arjun writes his mother's rules, in plain words" : "Priya writes her own rules, when calm"}</p>
        </div>
        <div className="glass flex rounded-full p-1 text-sm font-semibold" role="group" aria-label="Whose rules">
          {([["kamala", "Kamala · Guardian"], ["priya", "Priya · Self-protect"]] as const).map(([id, label]) => (
            <button key={id} onClick={() => setWho(id)} aria-pressed={who === id}
              className={`rounded-full px-4 py-1.5 transition ${who === id ? "bg-white text-navy-950" : "text-white/70 hover:text-white"}`}>{label}</button>
          ))}
        </div>
      </div>
      <ol className="mt-5 grid gap-2 sm:grid-cols-2 lg:grid-cols-5">
        {(all ? rules : rules.slice(0, 5)).map((r) => (
          <li key={r.id} className="glass flex gap-3 rounded-2xl p-3.5 sm:block">
            <span className="font-mono text-xs font-bold leading-5 text-sky">{r.id}</span>
            <p className="text-sm leading-snug text-white/85 sm:mt-1">{r.text}</p>
          </li>
        ))}
      </ol>
      {!all && rules.length > 5 && (
        <button onClick={() => setAll(true)} className="glass mt-2 w-full rounded-2xl p-3 text-sm font-semibold text-sky">
          Show all {rules.length} rules
        </button>
      )}
      <div className="mt-3 grid gap-2 sm:grid-cols-2">
        <p className="glass rounded-2xl p-3.5 text-sm text-white/80"><span className="font-bold text-safe">Kavach can read</span> · {ACCESS.can.join(", ")}</p>
        <p className="glass rounded-2xl p-3.5 text-sm text-white/80"><span className="font-bold text-danger">Never</span> · {ACCESS.never.join(", ")}</p>
      </div>
      {who === "priya" && <p className="mt-3 text-sm text-white/55">Same engine, a different rules file. Priya is her own approver, so her limits use a waiting period instead of a second person.</p>}
    </>
  );
}
