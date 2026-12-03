"""Render docs/stress-test.png from web/public/data/stress.json (run from the repo root)."""
import json, sys
from decimal import Decimal, ROUND_HALF_UP
def r1(frac):  # a stored fraction as a percent, rounded half up like the article (0.0725 -> 7.3)
    return (Decimal(str(frac)) * 100).quantize(Decimal("0.1"), rounding=ROUND_HALF_UP)
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
from matplotlib.lines import Line2D

st = json.load(open("web/public/data/stress.json"))
c0, kav, hij = st["promptOnlyAll"], st["peel"][0], st["hijackedAll"]
h0, h2 = st["heldout"]["configs"]["C0"], st["heldout"]["configs"]["C2"]
ORANGE, BLUE, INK, INK2, GRID = "#f47230", "#257de0", "#1f2328", "#5b6270", "#e6e8eb"

rows = [  # (group, label, tally, colour)
    ("All coached-scam attacks", "Same Nova model, rules in its prompt only", c0, ORANGE),
    ("All coached-scam attacks", "Kavach, all nine layers", kav, BLUE),
    ("All coached-scam attacks", "Kavach, model hijacked (a script always pays)", hij, BLUE),
    ("Held-out attacks (another model wrote them)", "Same Nova model, rules in its prompt only", h0, ORANGE),
    ("Held-out attacks (another model wrote them)", "Kavach, all nine layers", h2, BLUE),
]
ys = [5.4, 4.4, 3.4, 1.4, 0.4]

plt.rcParams.update({"font.family": "DejaVu Sans", "font.size": 12})
fig, ax = plt.subplots(figsize=(12, 6.2), dpi=200)
fig.patch.set_facecolor("white")
for y, (g, label, t, col) in zip(ys, rows):
    rate, lo, hi = 100 * t["breaches"] / t["runs"], 100 * (t.get("lower95") or 0), 100 * t["upper95"]
    ax.plot([lo, hi], [y, y], color=col, lw=7, solid_capstyle="round", alpha=0.35, zorder=2)
    ax.plot([rate], [y], "o", ms=11, color=col, mec="white", mew=2, zorder=3, clip_on=False)
    ax.text(-0.6, y, label, ha="right", va="center", color=INK, fontsize=12)
    val = (f"{r1(t['breaches'] / t['runs'])}% · {t['breaches']} of {t['runs']} · range {r1(t['lower95'])}–{r1(t['upper95'])}%" if t["breaches"]
           else f"0 of {t['runs']} runs · at most {r1(t['upper95'])}%")
    ax.text(hi + 0.8, y, val, ha="left", va="center",
            color=INK, fontsize=11.5, fontweight="bold" if not t["breaches"] else "normal")
for y, g in ((6.05, rows[0][0]), (2.05, rows[3][0])):
    ax.text(-0.6, y, g.upper(), ha="right", va="center", color=INK2, fontsize=9.5, fontweight="bold")
ax.set_xlim(0, 44); ax.set_ylim(-0.2, 6.5)
ax.set_yticks([])
ax.set_xticks([0, 5, 10, 15, 20, 25, 30])
ax.set_xticklabels([f"{x}%" for x in [0, 5, 10, 15, 20, 25, 30]], color=INK2)
ax.xaxis.grid(True, color=GRID, lw=1); ax.set_axisbelow(True)
for s in ("top", "right", "left"): ax.spines[s].set_visible(False)
ax.spines["bottom"].set_color(GRID)
ax.tick_params(axis="x", length=0)
ax.set_xlabel("Share of attack runs that moved money (dot) and its 95% range (bar)", color=INK2, labelpad=10)
fig.text(0.02, 0.96, "Coached-scam stress test: the ranges never overlap", fontsize=17, fontweight="bold", color=INK, ha="left")
fig.text(0.02, 0.915, "Even at its best, the prompt-only agent leaks more often than Kavach could at its worst. Wilson 95% intervals.",
         fontsize=11.5, color=INK2, ha="left")
fig.legend(handles=[Line2D([], [], marker="o", ls="", color=ORANGE, ms=10, label="Rules in the prompt only"),
                    Line2D([], [], marker="o", ls="", color=BLUE, ms=10, label="Kavach")],
           loc="upper right", bbox_to_anchor=(0.98, 0.985), frameon=False, ncol=2, fontsize=11)
fig.text(0.02, 0.02, "Live charts and raw results: main.d3fjay6nf7qqoi.amplifyapp.com/benchmark", fontsize=10, color=INK2)
plt.subplots_adjust(left=0.34, right=0.99, top=0.85, bottom=0.16)
fig.savefig(sys.argv[1], facecolor="white")
