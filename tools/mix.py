"""Mixes the light layers from bake.c into the day and evening atlases. Called by bake.js."""
import json, sys
import numpy as np
from PIL import Image
tmp, root, mode = sys.argv[1:4]
J = json.load(open(f'{tmp}/charts.json')); L = np.fromfile(f'{tmp}/layers.bin', 'f4').reshape(-1, 6, 3)
# Strength of each layer (red, green, blue), fitted so that baking the drawn furniture reproduces
# the original day.webp and eve.webp. Layers: sun, sky, ground, downlights by day, downlights by night, lamps.
MIX = {
    'day': ({0: (2.336, 2.014, 1.602), 1: (1.040, 1.269, 1.394), 2: (1.658, 1.502, 1.222), 3: (1.530, 1.415, 1.250)}, J['range'][0]),
    'eve': ({1: (.026, .025, .047), 2: (.038, .029, .027), 4: (1.462, 1.177, .831), 5: (.516, .405, .276)}, J['range'][1]),
}
for name, (mix, top) in MIX.items():
    light = sum(L[:, k] * np.array(c, 'f4') for k, c in mix.items())
    v = (np.clip(np.sqrt(light / top), 0, 1) * 255 + .5).astype('u1')
    im = np.zeros((J['h'], J['w'], 3), 'u1'); at = 0
    for x, y, w, h in J['charts']:
        im[y:y+h, x:x+w] = v[at:at+w*h].reshape(h, w, 3); at += w * h
    Image.fromarray(im).save(f'{root}/{name}{"" if mode == "drawn" else "-" + mode}.webp', quality=98, method=6)
