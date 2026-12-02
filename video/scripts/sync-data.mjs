// Copies Kavach's real copy and benchmark data into src/synced so the video reads the same
// figures the site does. Run before studio/render (npm run sync). Never edit src/synced by hand.
import { copyFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const out = join(root, "video", "src", "synced");
mkdirSync(out, { recursive: true });
const files = [
  ["web/lib/story.ts", "story.ts"],
  ["web/lib/scenarios.ts", "scenarios.ts"],
  ["web/lib/scenario-claims.json", "scenario-claims.json"],
  ["web/public/data/results.json", "results.json"],
  ["web/public/data/scorecard.json", "scorecard.json"],
  ["web/public/data/stress.json", "stress.json"],
  ["web/public/data/what-broke.json", "what-broke.json"],
];
for (const [src, dst] of files) copyFileSync(join(root, src), join(out, dst));

// The nine layers' names, icons, groups and colours, read from the site's LayerRail.tsx.
import { readFileSync, writeFileSync } from "node:fs";
const rail = readFileSync(join(root, "web/components/landing/LayerRail.tsx"), "utf8");
const layers = [...rail.matchAll(/\{ id: "(L\d)", name: "([^"]+)", icon: (\w+), group: "(\w+)", line: "([^"]+)" \}/g)]
  .map(([, id, name, icon, group, line]) => ({ id, name, icon, group, line }));
const groups = Object.fromEntries([...rail.matchAll(/(\w+): \{ label: "([^"]+)", color: "(#[0-9a-f]{6})" \}/g)]
  .map(([, k, label, color]) => [k, { label, color }]));
if (layers.length !== 9 || Object.keys(groups).length !== 5) throw new Error(`LayerRail parse failed: ${layers.length} layers, ${Object.keys(groups).length} groups`);
writeFileSync(join(out, "rail.json"), JSON.stringify({ layers, groups }, null, 2));
console.log(`synced ${files.length} files + rail.json into src/synced`);
