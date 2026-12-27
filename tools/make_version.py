"""Writes the build version into src/core/constants.js (block // <GEN:VERSION> ... // </GEN:VERSION>),
stamps the data files in src/page.html and puts index.html together (tools/build_index.py).

Run before every commit with the commit message of the upcoming change:
    python tools/make_version.py "Kurze Beschreibung der Änderung"
The version is the number of commits on main plus one; the tooltip in the debug panel (F3)
lists this change and the previous ones from `git log`.
"""
import datetime, hashlib, json, os, re, subprocess, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
msg = " ".join(sys.argv[1:]).strip()
git = lambda *a: subprocess.run(["git", "-C", ROOT, *a], capture_output=True, text=True).stdout.strip()
count = int(git("rev-list", "--count", "HEAD") or 0) + 1
log = [l for l in git("log", "-12", "--date=format:%d.%m. %H:%M", "--pretty=%ad|%s").splitlines() if l]
now = datetime.datetime.now().strftime("%d.%m. %H:%M")
changes = ([f"{now}|{msg}"] if msg else []) + log
changes = [{"date": c.split("|", 1)[0], "text": c.split("|", 1)[1]} for c in changes[:12]]
block = ("// <GEN:VERSION> written by tools/make_version.py - do not edit by hand\n"
         f"const BUILD = {json.dumps({'version': count, 'date': datetime.date.today().isoformat(), 'changes': changes}, ensure_ascii=False)};\n"
         "// </GEN:VERSION>")
p = os.path.join(ROOT, "src", "core", "constants.js")
s = open(p, encoding="utf-8").read()
b, e = "// <GEN:VERSION>", "// </GEN:VERSION>"
i, j = s.index(b), s.index(e) + len(e)
open(p, "w", encoding="utf-8").write(s[:i] + block + s[j:])
# Data files get a ?v= made from their content: a changed file is always loaded fresh (GitHub Pages lets
# browsers keep files for 10 minutes; an old data file with a new index.html breaks the game).
def stamp(m):
    with open(os.path.join(ROOT, m.group(1)), "rb") as f:
        return f'{m.group(1)}?v={hashlib.sha1(f.read()).hexdigest()[:8]}"'
p = os.path.join(ROOT, "src", "page.html")
s = open(p, encoding="utf-8").read()
s = re.sub(r'(?<=<script src=")(data/[\w/]+\.js)\?v=\w+"', stamp, s)
open(p, "w", encoding="utf-8").write(s)
subprocess.run([sys.executable, os.path.join(ROOT, "tools", "build_index.py")], check=True)
print(f"Version {count}: {msg or '(ohne Nachricht)'}")
