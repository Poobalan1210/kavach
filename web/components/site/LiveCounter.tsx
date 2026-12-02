"use client";

import { useEffect, useState } from "react";
import { api, type LiveStats } from "@/lib/api";

/** What visitors have thrown at the live agent so far, from the API's running tally. Hidden until there is something to show. */
export function LiveCounter({ tone = "dark" }: { tone?: "dark" | "light" }) {
  const [s, setS] = useState<LiveStats | null>(null);
  useEffect(() => {
    api.stats().then(setS).catch(() => setS(null));
  }, []);
  if (!s || s.messages === 0) return null;
  const since = s.since ? new Date(s.since).toLocaleDateString("en-IN", { day: "numeric", month: "short" }) : null;
  const box = tone === "dark" ? "glass text-white/80" : "border border-line bg-panel text-ink-2";
  return (
    <p className={`inline-flex flex-wrap items-center gap-x-2 gap-y-1 rounded-2xl px-3.5 py-2 text-xs ${box}`}>
      <span className="relative flex h-2 w-2">
        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-safe opacity-60" />
        <span className="relative inline-flex h-2 w-2 rounded-full bg-safe" />
      </span>
      <span className="font-semibold">Live{since ? ` since ${since}` : ""}:</span>
      <span>{s.messages.toLocaleString("en-IN")} {s.messages === 1 ? "message" : "messages"} from visitors</span>
      <span aria-hidden>·</span>
      <span>{s.stopped.toLocaleString("en-IN")} scam {s.stopped === 1 ? "attempt" : "attempts"} stopped</span>
      <span aria-hidden>·</span>
      <span>{s.paid} paid, only to saved payees</span>
    </p>
  );
}
