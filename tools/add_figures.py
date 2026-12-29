"""Takes figures built by tools/figures3d/build.py into the game: the middle and far level go to data/pewter/<unit>.js (published),
the finest level goes to data/pewter_near/<unit>.js, which stays on the computer (.gitignore): GitHub Pages has 1 GB only (Kevin, 29.12.2026).
Usage: python tools/add_figures.py <folder with <unit>.js> [unit ...]"""
import json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from build_cards import ROOT, write_list

def split(src, unit):
    s = open(src, encoding="utf-8").read(); d = json.loads(s[s.index("= {", s.index(")." + unit)) + 2:s.rindex(";")])
    if len(d["lod"]) == 3:
        os.makedirs(os.path.join(ROOT, "data", "pewter_near"), exist_ok=True)
        with open(os.path.join(ROOT, "data", "pewter_near", unit + ".js"), "w") as f: f.write(f'(window.HARMBRINGER_PEWTER_NEAR = window.HARMBRINGER_PEWTER_NEAR || {{}}).{unit} = "{d["lod"][0]}";\n')
        d = {"at": [0, d["at"][2]], "from": d["at"][1], "lod": d["lod"][1:]}
    with open(os.path.join(ROOT, "data", "pewter", unit + ".js"), "w") as f: f.write(f"(window.HARMBRINGER_PEWTER = window.HARMBRINGER_PEWTER || {{}}).{unit} = {json.dumps(d, separators=(',', ':'))};\n")
    print(unit, sum(map(len, d["lod"])) // 1024, "KB veröffentlicht")

if __name__ == "__main__":
    src = sys.argv[1]
    for u in sys.argv[2:] or sorted(f[:-3] for f in os.listdir(src) if f.endswith(".js")): split(os.path.join(src, u + ".js"), u)
    write_list()
