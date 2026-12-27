#!/bin/bash
# Veröffentlichen: Bilderliste, Version, index.html bauen, testen, committen, pushen. Bricht beim ersten Fehler ab.
#   bash tools/publish.sh "Beschreibung der Änderung" [schnell]     schnell = nur die vier Grundtests (z. B. nur neue Bilder)
set -eo pipefail; cd "$(dirname "$0")/.."; [ -n "$1" ] || { echo "Beschreibung fehlt"; exit 1; }
export NODE_PATH=${NODE_PATH:-$(npm root -g)}
git pull -q --ff-only
python3 tools/build_index.py > /dev/null; git diff --quiet -- index.html || echo "index.html aus src/ neu gebaut"
python3 tools/build_ui_art.py | tail -1
V=$(( $(git rev-list --count HEAD) + 1 )); sed -i -E "s/letzte veröffentlichte Version: [0-9]+/letzte veröffentlichte Version: $V/" design/arbeitsstand.md
python3 tools/make_version.py "$1" | tail -1
node tools/test/all.js $2
git add -A
git -c user.name="Kevin Gehler" -c user.email="kevin.gehler@gmx.net" commit -qm "$1${TRAILER:+

$TRAILER}"
git push -q origin HEAD:main; git fetch -q; git status -sb | head -1
