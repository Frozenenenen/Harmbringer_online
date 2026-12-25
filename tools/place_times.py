#!/usr/bin/env python3
"""Day and night versions of the place pictures: reads the prompts in design/ui_bilder.md, finds the time of day of every existing
picture and writes the prompt for the missing half to design/data/ortsbilder_tageszeit.json.
Existing entries keep number and text. Run: python tools/place_times.py"""
import json, pathlib, re, collections

ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = ROOT / 'design/data/ortsbilder_tageszeit.json'
FIRST = 692
STYLE = (", in the style of Albrecht Dürer, early 16th-century German Renaissance woodcut and copper engraving, dense fine cross-hatching and "
         "parallel-line shading, black ink on aged yellowed laid paper, high contrast, grim, macabre, memento mori, Danse Macabre mood, northern Germany "
         "around 1371, cinematic composition, the lower third of the picture dark and calm with little detail, no lettering, no caption, no inscription")
LIGHT = {'nacht': ". Deep night: black starry sky with a pale moon, moonlight like bare parchment on faces, bones and roofs, all figures clearly readable, long black shadows. Medieval Low German architecture",
         'tag': ". Bright day: pale open sky with drifting clouds, broad areas of bare parchment, light ground, all figures clearly readable. Medieval Low German architecture"}
# Underground or under water: the time of day cannot be seen.
TIMELESS = {'eisleben', 'iberg', 'vineta', 'hoya', 'northeim', 'einbeck'} | {('osnabrueck', 'ahnungslos')}
# People do not hold a pig market at midnight: own night scenes for the unaware.
NIGHT = {
 'achim': "Living farmers sleep in the hay on a meadow, hats over their faces, one snores with an open mouth; behind them on the dike, unnoticed, a long row of skeletons stands against the moon",
 'amelinghausen': "A living bearded farmer with a lantern leads his ox home and yawns, his eyes on the path; behind him, unnoticed, skeletons climb out of a burial mound",
 'aurich': "A living Frisian chieftain in a fur cloak sleeps in a chair in front of his brick tower house, a jug in his lap; behind him, unnoticed, skeletons bend over his chair",
 'berlin': "Living fishermen sit in their boats under a wooden bridge around a small lantern and tell stories, leaning towards each other; from the bridge above them, unnoticed, skeletons look down",
 'bispingen': "A living sexton with a lantern locks the door of a squat fieldstone church and looks at his keys; behind him between the boulders of the field, unnoticed, skeletal hands push up from the earth",
 'fallersleben': "Living women sit on a bench in front of a half-timbered house around one candle, spin wool and tell ghost stories, heads together; behind the bench, unnoticed, skeletons listen",
 'fallingbostel': "A living miller in a nightshirt stands in the door of his watermill with a candle, yawns and scratches his head, looking at the wrong side; on the other side of the turning mill wheel, unnoticed, skeletons climb out of the water",
 'gadebusch': "Two living guards beside a tithe chest play dice on its lid by lantern light, heads together; behind them, unnoticed, a skeletal hand already lies on the edge of the chest",
 'halle': "Living salt workers stand sleepily around steaming brine pans, leaning on their rakes, eyes half closed; in the steam behind them, unnoticed, stand skeletons",
 'hannover': "A living night watchman with a horn and a lantern walks past the scaffold of a church tower and yawns; above him on the scaffold, unnoticed, skeletons sit in a row and look down at him",
 'herford': "Living canonesses walk through a courtyard to the night prayer, candles in their hands, heads bowed, singing; behind the iron gate, unnoticed, skeletons watch, their fingers on the bars",
 'hermannsburg': "Living boys catch crayfish on a river bank with a lantern, bent over a basket, giggling; in the black water right in front of their feet, unnoticed, pale skulls look up",
 'jever': "Living Frisian peasants sit around a small fire behind a dike, drink and sing with their backs to the sea; on top of the dike behind them, unnoticed, a long line of undead stands against the moon",
 'kassel': "A living watchman sleeps on a high scaffold beam of a castle under construction, his lantern beside him, legs dangling; on the ladders below him, unnoticed, skeletons climb up",
 'kiel': "Two living sailors sleep leaning against each other on a bale of furs on a pier; in the fog behind them, unnoticed, a row of tall skeletons wades toward the pier",
 'koenigslutter': "Living monks kneel at the night prayer in a Romanesque church, eyes closed, a single candle before them; behind them, unnoticed, the stone lid of a royal tomb slides aside and a skeletal hand with rings feels along the edge",
 'lauenburg': "Living ferrymen sit around a fire on a river bank at the foot of a steep hill, all with their backs to the river, passing a jug; behind them, unnoticed, flat boats full of skeletons glide toward the bank",
 'leipzig': "A living night watchman with a lantern walks between closed market stalls and calls the hour, looking up at the church clock; between the stalls, unnoticed, hooded skeletons stand in the dark",
 'luckau': "Living guards sit in front of a town gate and roast a sausage over a fire basket, looking at nothing else, a pig sleeps beside them; on the gate above them, unnoticed, skeletons raise a black banner",
 'minden': "A living drunken carter walks over a stone bridge into a town with his goose under his arm and sings; under the arches, unnoticed, skeletons cling to the stones like bats",
 'moelln': "A living fool in a cap with bells sits on a well in an empty street by moonlight and talks to his puppet, grinning; behind him, unnoticed, hooded skeletons sit in a half circle like an audience",
 'nauen': "Living farmers dig for eels in a drainage ditch by the light of one lantern, backs bent, all looking down into the mud; behind them on the horizon of the flat moor, unnoticed, a long dark line of undead",
 'naumburg': "A living stone mason has fallen asleep at the feet of a life-sized statue of a noblewoman, hammer in his lap, a candle beside him; in the row of statues behind him, unnoticed, one figure is a skeleton that slowly turns its head",
 'neuruppin': "Living people sit on church benches at the midnight mass with candles in their hands, some asleep; in the last row behind them, unnoticed, sit skeletons with folded hands and candles",
 'nordhausen': "Two living drunken burghers hug a tall wooden statue of a knight on an empty market square and sing to it; behind the statue, unnoticed, stand hooded skeletons",
 'oldenburg': "A living maid empties a bucket into a moat, a lantern in her other hand, and yawns with closed eyes; in the reflection on the water, unnoticed, skeletons stand behind her on the bank",
 'otterndorf': "A living dike warden with a lantern walks along the foot of a dike and hums, his eyes on the ground; on top of the dike behind him, unnoticed, skeletons walk in the same direction",
 'paderborn': "A living woman in a headscarf fills her clay jug at a clear spring pool by lantern light and looks at the reflection of the moon; in the water beside it, unnoticed, the reflections of skulls",
 'schwarmstedt': "Living fishermen sit in two small boats on a flooded meadow and stare sleepily at a lantern that lures the fish; around the boats, unnoticed, skulls rise out of the water",
 'wittingen': "Three living burghers in kettle hats sleep on the grass inside a town wall beside an empty barrel, their wooden bowling balls around them; one of the balls is, unnoticed, a skull, more skulls look through the gate behind them",
 'zerbst': "Living brewers sit on big beer barrels on a market square by lantern light and toast each other with closed eyes; out of the bunghole of the last barrel, unnoticed, a skeletal hand reaches",
}

WORDS_N = r'\b(night|moonlit|moonlight|moon|midnight|dusk|evening|twilight|nightfall|sunset|starry)\b'
WORDS_L = r'\b(torch\w*|lantern\w*|candle\w*)\b'
WORDS_D = r'\b(morning|daylight|day|noon|midday|afternoon|dawn|sunny|sunlight|sunrise)\b'


def time_of(text):
    t = text.lower(); n, d = re.search(WORDS_N, t), re.search(WORDS_D, t)
    if bool(n) != bool(d): return 'nacht' if n else 'tag'
    return 'nacht' if re.search(WORDS_L, t) and not d else 'tag'


def turn(text, to):
    """Replaces the words for the time of day."""
    rules = [(r'(?i)\b(early |late |summer |windy |grey |foggy |misty )?(morning mist|morning fog)\b', 'night mist'), (r'(?i)\b(windy|grey|foggy|misty|early|late)? ?\b(morning|afternoon|midday|noon|dawn|day)\b', ' night'), (r'(?i)\b(bright )?(daylight|sunlight)\b', 'moonlight'), (r'(?i)\bsun\b', 'moon')] if to == 'nacht' else \
            [(r'(?i)\b(with|by) (a |the )?(full moon|moonlight)\b', ''), (r'(?i)\bwith torches and\b', 'with'), (r'(?i),? with torches\b', ''), (r'(?i)\b(moonlit|starry|early|late|dark) (night|evening)\b', 'day'), (r'(?i)\b(night|dusk|evening|twilight|nightfall|midnight|sunset)\b', 'day'), (r'(?i)\bmoonlit\b', 'sunlit'), (r'(?i)\bmoonlight\b', 'daylight'), (r'(?i)\bdark (window|street)\b', r'\1')]
    for a, b in rules: text = re.sub(a, b, text)
    text = re.sub(r' +([,.;:])', r'\1', re.sub(r'\s+', ' ', text)).strip(' ,.')
    return re.sub(r'([.!?]) ([a-z])', lambda m: m[1] + ' ' + m[2].upper(), re.sub(r'(?i)\b(day|night), (daylight|moonlight)\b', r'\1', text))


def main():
    prompts = {}
    for s in re.split(r'(?m)^(?=#### Nr\. |### |## )', (ROOT / 'design/ui_bilder.md').read_text(encoding='utf-8')):
        m = re.match(r'#### Nr\. (\d+) · `story/ort_([a-z0-9_]+)\.jpg`', s); c = re.search(r'```\n(.*?)\n```', s, re.S)
        if m and c: prompts[m[2]] = re.sub(r'\s+', ' ', c[1])
    world = (ROOT / 'data/world_data.js').read_text(encoding='utf-8'); at = {}
    for m in re.finditer(r'\{ *id: ?"(\w+)"[^\n]*?\bq: ?(\d+), *r: ?(\d+)', world): at.setdefault(m[1], (int(m[2]), int(m[3])))
    home = at.get('huegelgrab') or at.get('wilseder_berg') or at['undeloh']
    places = sorted({re.sub('_(ahnungslos|aufruhr)$', '', k) for k in prompts}, key=lambda p: ((at.get(p, (9e4, 0))[0] - home[0]) ** 2 + (at.get(p, (9e4, 0))[1] - home[1]) ** 2, p))
    old = json.loads(OUT.read_text(encoding='utf-8')) if OUT.exists() else []; have = {(e['ort'], e['zustand']) for e in old}
    nr = max([FIRST - 1] + [e['nr'] for e in old]) + 1; new = []
    for p in places:
        for z in ('ahnungslos', 'aufruhr'):
            if p in TIMELESS or (p, z) in TIMELESS or (p, z) in have: continue
            src = prompts.get(f'{p}_{z}', prompts.get(p)); core = re.split(r',? in the style of', src)[0]; to = 'nacht' if time_of(core) == 'tag' else 'tag'
            if z == 'ahnungslos' and to == 'nacht' and p in NIGHT:
                view = re.search(r'(?i)viewpoint:.*', core); core = NIGHT[p] + '. ' + (view[0] if view else '')
            text = turn(core, to); new.append({'nr': nr, 'ort': p, 'zustand': z, 'zeit': to, 'datei': f'ort_{p}_{z}_{to}', 'prompt': text[0].upper() + text[1:] + LIGHT[to] + STYLE}); nr += 1
    OUT.write_text(json.dumps(old + new, ensure_ascii=False, indent=0) + '\n', encoding='utf-8')
    print(len(old), 'alt,', len(new), 'neu', collections.Counter((e['zustand'], e['zeit']) for e in new), 'home', home, 'ohne Lage', [p for p in places if p not in at])
    unused = set(NIGHT) - {e['ort'] for e in old + new if e['zeit'] == 'nacht' and e['zustand'] == 'ahnungslos'}; print('ungenutzt', unused)


if __name__ == '__main__': main()
