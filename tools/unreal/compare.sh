#!/bin/bash
# Compares the C++ core with the browser version: both must make the same battlefields, ways and attacks.
# Usage: bash tools/unreal/compare.sh [folder for temporary files]
set -e
cd "$(dirname "$0")/../.."; T=${1:-$(mktemp -d)}; mkdir -p "$T"; C=unreal/Source/HarmbringerCore; export NODE_PATH=${NODE_PATH:-$(npm root -g)}
g++ -std=c++20 -O2 -Wall -Wextra -Wshadow -Werror -I$C/Public tools/unreal/test_fields.cpp $C/Private/*.cpp -o "$T/fields"
node tools/unreal/export_data.js "$T/data" > /dev/null; node tools/unreal/reference_fields.js "$T/js.txt"; "$T/fields" "$T/data" > "$T/cpp.txt"
if cmp -s "$T/js.txt" "$T/cpp.txt"; then echo "ok   $(grep -c '^#' "$T/js.txt") Schlachtfelder, $(wc -l < "$T/js.txt") Zeilen gleich"; else echo "ANDERS"; diff "$T/js.txt" "$T/cpp.txt" | head -20; exit 1; fi
