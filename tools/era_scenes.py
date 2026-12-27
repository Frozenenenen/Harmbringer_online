"""Picture jobs for the places of an epoch: design/data/ortsbilder_<year>.json.

Four pictures per place (calm/alarm x day/night), built from tools/eras/scenes_<year>.txt (scenes by kind of
place, {L}-less: the landmark follows as a sentence), <year>_places.txt (landmarks) and <year>_myths.txt
(own scenes). Numbers are fixed once given: existing entries keep their number and prompt.
Usage: python tools/era_scenes.py 1471 <first free number>
"""
import json, os, re, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
E = os.path.join(ROOT, "tools", "eras")
year, first = sys.argv[1], int(sys.argv[2])
rows = lambda f: [l.rstrip("\n").split("|") for l in open(os.path.join(E, f), encoding="utf-8") if "|" in l and not l.startswith("#")]
wd = open(os.path.join(ROOT, "data", "world_data.js"), encoding="utf-8").read()
era = open(os.path.join(E, f"{year}.js"), encoding="utf-8").read()
kind = {}
for s in (wd[wd.index("  nodes: ["):], era[era.index("  nodes: ["):]):
    for i, t in re.findall(r'\{ id: "(\w+)",\s*name: "[^"]*".*?type: "(\w+)"', s): kind.setdefault(i, t)
KIND = {"WORLDLY": "town", "VILLAGE": "village", "CHRISTIAN": "abbey"}
OVERRIDE = {"husum": "town", "rendsburg": "town", "wolfenbuettel": "town", "meldorf": "village", "tangermuende": "town", "salzwedel": "town", "gardelegen": "town", "bernau": "town", "spandau": "town"}
pool = {}
for k, st, tm, sc in rows(f"scenes_{year}.txt"): pool.setdefault((k, st, tm), []).append(sc)
LIGHT = {("day", "calm"): " Bright day, pale open sky with drifting clouds.", ("day", "alarm"): " Bright day, pale open sky with drifting clouds.",
         ("night", "calm"): " Deep night, black starry sky with a pale moon, all figures clearly readable.",
         ("night", "alarm"): " Three burning torches light the people. Deep night, black starry sky with a pale moon, all figures clearly readable."}
EN = {"calm": "ahnungslos", "alarm": "aufruhr"}; DE = {"day": "tag", "night": "nacht"}
out_p = os.path.join(ROOT, "design", "data", f"ortsbilder_{year}.json")
old = {j["f"]: j for j in json.load(open(out_p, encoding="utf-8"))} if os.path.exists(out_p) else {}
places = [r for r in rows(f"{year}_places.txt") if r[0] != "wilseder_berg"]; myths = rows(f"{year}_myths.txt")
jobs, count = [], {}
def add(pid, st, tm, p):
    f = f"e{year}_ort_{pid}_{EN[st]}_{DE[tm]}"
    jobs.append(old.get(f) or dict(n=0, f=f, p=p))
for tm in ("day", "night"):
    for pid, land, _ in places:
        k = OVERRIDE.get(pid) or KIND[kind[pid]]
        for st in ("calm", "alarm"):
            key = (k, st, tm); i = count.get(key, 0); count[key] = i + 1
            add(pid, st, tm, f"{pool[key][i % len(pool[key])]} In the background: {land}. Eye level.{LIGHT[(tm, st)]}")
    for pid, calm, alarm, _ in myths:
        for st, sc in (("calm", calm), ("alarm", alarm)):
            under = pid in ("vineta", "kyffhaeuser", "iberg")
            sc = re.sub(r" at (night|dusk)\b", "", sc)
            add(pid, st, tm, sc + ("" if under else LIGHT[(tm, "calm")]))
n = max([first - 1] + [j["n"] for j in old.values()])
for j in jobs:
    if not j["n"]: n += 1; j["n"] = n
json.dump(jobs, open(out_p, "w", encoding="utf-8"), ensure_ascii=False, indent=0)
print(len(jobs), "Bilder, Nr.", jobs[0]["n"], "bis", max(j["n"] for j in jobs), {k: v for k, v in count.items()})
