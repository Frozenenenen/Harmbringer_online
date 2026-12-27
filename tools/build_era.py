"""Builds data/era_<year>.js: tools/eras/<year>.js (rules, places, research, scenes) plus the place texts.

Texts: tools/eras/<year>_places.txt (id|landmark for pictures|text) and <year>_myths.txt (id|calm|alarm|text).
Usage: python tools/build_era.py [1471]
"""
import json, os, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
E = os.path.join(ROOT, "tools", "eras")

def rows(name):
    p = os.path.join(E, name)
    return [l.rstrip("\n").split("|") for l in open(p, encoding="utf-8") if "|" in l and not l.startswith("#")]

def main(year):
    texts = {r[0]: r[-1] for f in (f"{year}_places.txt", f"{year}_myths.txt") for r in rows(f)}
    body = open(os.path.join(E, f"{year}.js"), encoding="utf-8").read().rstrip()
    body += f"\n// Texts of the places, from tools/eras/{year}_places.txt and {year}_myths.txt.\n"
    body += f"window.HARMBRINGER_ERAS[{year}].places = {json.dumps(texts, ensure_ascii=False, indent=1)};\n"
    out = os.path.join(ROOT, "data", f"era_{year}.js")
    open(out, "w", encoding="utf-8").write("// Built by tools/build_era.py - do not edit by hand.\n" + body)
    print(out, len(texts), "Ortstexte")

if __name__ == "__main__":
    main(sys.argv[1] if len(sys.argv) > 1 else "1471")
