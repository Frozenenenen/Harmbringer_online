#!/bin/bash
# All tests that need no Unreal: structure, then the core against the browser version (same places, same random numbers, same result).
# Usage: bash Tests/run.sh [folder for temporary files]
set -e
cd "$(dirname "$0")/.."; T=${1:-$(mktemp -d)}; mkdir -p "$T/obj"; C=Source/HarmbringerCore; export NODE_PATH=${NODE_PATH:-$(npm root -g)}
python3 Tests/check_structure.py
for f in $(find $C/Private -name '*.cpp' ! -name HarmbringerCoreModule.cpp) Tests/test_*.cpp; do
	echo "$f $T/obj/$(echo "$f" | tr / _).o"
done | xargs -P 8 -L 1 sh -c 'g++ -std=c++20 -O2 -Wall -Wextra -Wshadow -Werror -fno-exceptions -fno-rtti -ISource/HarmbringerCore/Public -c "$0" -o "$1"'
g++ "$T"/obj/Source_*.o "$T/obj/Tests_test_math.cpp.o" -o "$T/math"; "$T/math"
node Tools/export_data.js "$T/data" > /dev/null
for t in fields; do
	g++ "$T"/obj/Source_*.o "$T/obj/Tests_test_$t.cpp.o" -o "$T/$t"
	node Tests/reference_$t.js "$T/$t.js.txt"; "$T/$t" "$T/data" > "$T/$t.cpp.txt"
	if cmp -s "$T/$t.js.txt" "$T/$t.cpp.txt"; then echo "ok   $t: $(grep -c '^#' "$T/$t.js.txt") Fälle, $(wc -l < "$T/$t.js.txt") Zeilen gleich"
	else echo "ANDERS $t"; diff "$T/$t.js.txt" "$T/$t.cpp.txt" | head -20; exit 1; fi
done
