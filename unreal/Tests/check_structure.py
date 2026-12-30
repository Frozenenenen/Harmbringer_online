#!/usr/bin/env python3
"""Keeps the structure of the project (README.md, "Aufbau"): layers of the core, no Unreal in the rules, short files."""
import pathlib, re, sys
ROOT = pathlib.Path(__file__).resolve().parent.parent
CORE = ROOT / 'Source/HarmbringerCore'
LAYERS = ['Base', 'Data', 'World', 'Battle', 'Campaign', 'Story']      # a layer may only include itself and the ones before it
MAX_LINES = 350
bad = []
for f in sorted(CORE.rglob('*')):
    if f.suffix not in ('.h', '.cpp') or f.name == 'HarmbringerCoreModule.cpp':
        continue
    rel, layer = f.relative_to(ROOT), f.parent.name
    if layer not in LAYERS:
        bad.append(f'{rel}: liegt in keinem Themenordner ({", ".join(LAYERS)})'); continue
    text = f.read_text(encoding='utf-8')
    for inc in re.findall(r'#include "([^"]+)"', text):
        top = inc.split('/')[0]
        if top not in LAYERS:
            bad.append(f'{rel}: {inc} gehört nicht zum Regelkern')
        elif LAYERS.index(top) > LAYERS.index(layer):
            bad.append(f'{rel}: {layer} darf {top} nicht kennen')
    if re.search(r'\b(FString|TArray|UObject|UE_LOG|TEXT)\b', text):
        bad.append(f'{rel}: benutzt Unreal-Typen')
    if re.search(r'\b(rand|srand|random_device)\b', text):
        bad.append(f'{rel}: Zufall nur über Base/ (sonst nicht wiederholbar)')
    if re.search(r'std::(sin|cos|tan|pow|exp|log)\b', text):
        bad.append(f'{rel}: Sin und Cos aus Base/Math.h nehmen (sonst je Rechner verschieden)')
    if re.search(r'^(static |inline )(?!const|constexpr|_assert)[\w:<>*& ]+ \w+( = .*)?;', text, re.M):
        bad.append(f'{rel}: globaler Zustand (auf dem Gastgeber laufen mehrere Kämpfe zugleich)')
for f in (ROOT / 'Source').rglob('*'):
    if f.suffix in ('.h', '.cpp') and (n := len(f.read_text(encoding='utf-8').splitlines())) > MAX_LINES:
        bad.append(f'{f.relative_to(ROOT)}: {n} Zeilen, höchstens {MAX_LINES}')
print('\n'.join(bad) if bad else 'ok   Aufbau')
sys.exit(bool(bad))
