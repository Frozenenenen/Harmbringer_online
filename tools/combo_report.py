"""Auswertung von tools/test/combos.js: python tools/combo_report.py [--md] <Dateien>
Je Armee zählt das bessere der beiden Pfad-Paare (nach Siegen, dann nach Überlebenden)."""
import collections, json, sys

md = "--md" in sys.argv
rows = [json.loads(l) for f in sys.argv[1:] if f != "--md" for l in open(f, encoding="utf-8") if l.startswith("{")]
win = lambda r: r["res"] == "victory"
pct = lambda l, f: 100 * sum(f(r) for r in l) / len(l) if l else 0
print(len(rows), "Kämpfe,", sum(r["res"][:3] == "ERR" for r in rows), "Fehler,", sum(r["res"] == "offen" for r in rows), "nach 40 Runden offen,", len({r["node"] for r in rows}), "Orte")
table = []
for st in ("mitte", "spaet"):
    by = collections.defaultdict(lambda: collections.defaultdict(list))
    for r in rows:
        if r["st"] == st: by[r["a"]][r["v"]].append(r)
    for a, vs in by.items():
        best = max(vs.values(), key=lambda l: (pct(l, win), pct(l, lambda r: r.get("left") or 0)))
        other = min(vs.values(), key=lambda l: (pct(l, win), pct(l, lambda r: r.get("left") or 0)))
        share = lambda s: pct([r for r in best if r["share"] == s], win)
        kind = lambda k: pct([r for r in best if (("Stadt" if r["kind"] == "WORLDLY" and r["size"] >= 32 else r["kind"]) == k)], win)
        full = [r for r in best if r["share"] == 1]; c = collections.Counter()
        for r in full: c.update(r["cost"])
        c = {k: v / len(full) for k, v in c.items()} if full else {}
        table.append((st, pct(best, win), a, share(.35), share(.6), share(1), pct(best, lambda r: r.get("left") or 0), kind("Stadt"), kind("CHRISTIAN"), kind("MYTHIC"), best[0]["paths"], pct(best, win) - pct(other, win),
                      f"{c.get('corpses', 0):.0f} L / {c.get('bones', 0):.0f} K / {c.get('souls', 0):.0f} S", sum(r.get("rounds", 40) for r in best) / len(best)))
for st in ("mitte", "spaet"):
    l = sorted([t for t in table if t[0] == st], key=lambda t: (-t[1], -t[6]))
    if not l: continue
    print(f"\n{st}: Siege in % | bei 35/60/100 % Kommando | Überlebende | Stadt Kloster Mythisch | Pfade (Vorsprung) | Kosten voll | Runden")
    for t in l:
        cells = [t[2], f"{t[1]:.0f}", f"{t[3]:.0f}/{t[4]:.0f}/{t[5]:.0f}", f"{t[6]:.0f}", f"{t[7]:.0f}", f"{t[8]:.0f}", f"{t[9]:.0f}", f"{t[10]} (+{t[11]:.0f})", t[12], f"{t[13]:.1f}"]
        print("| " + " | ".join(cells) + " |" if md else "  ".join(c.ljust(w) for c, w in zip(cells, (34, 4, 12, 4, 4, 4, 4, 26, 26, 5))))
