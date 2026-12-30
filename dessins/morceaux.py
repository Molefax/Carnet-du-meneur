#!/usr/bin/env python3
"""Redessine un morceau des victoires animées, décrit dans dessins/decors/fonds9.js :  python3 dessins/morceaux.py xb_ange xm_ange

Le résultat va dans construit/decors/. Les quatre nombres affichés sont son cadre dans le repère 200 x 430 : ce sont ceux
que source/js/33-victoires-animees.js donne à im(…). Un fond (xb_) est opaque, les autres sont transparents et rognés.
"""
import os, sys
import numpy as np
from PIL import Image
from playwright.sync_api import sync_playwright
from commun import R, dessins, fini

S = R + "/construit/decors/"
os.makedirs(S, exist_ok=True)
with sync_playwright() as p:
    b = p.chromium.launch()
    g = b.new_page(viewport={"width": 1200, "height": 2580})
    g.set_content("<style>body{margin:0}svg{display:block}</style><body><script>" + dessins() + "</script></body>")
    for n in sys.argv[1:]:
        H = 90 if n == "xx_brume" else 430
        g.set_viewport_size({"width": 1200, "height": H * 6})
        g.evaluate("([i,h])=>{document.body.innerHTML=fd(i,h)}", [n, H])
        brut = R + "/construit/brut.png"
        g.screenshot(path=brut, omit_background=True)
        if n.startswith("xb_"):
            fini(brut, brut, vig=0, L=800, grain=3, r=2)
            i, cadre, q = Image.open(brut).convert("RGB"), None, 74
        else:
            i, q = Image.open(brut).convert("RGBA").resize((800, H * 4), Image.LANCZOS), 80
            cadre = i.getbbox()
            if n == "xx_brume":  # les deux bords se rejoignent, pour défiler sans raccord
                a, f = np.asarray(i).astype(np.float32), 160
                k = np.linspace(0, 1, f)[None, :, None]
                z = a[:, :-f].copy()
                z[:, :f] = a[:, :f] * k + a[:, -f:] * (1 - k)
                i = Image.fromarray(z.astype(np.uint8))
                cadre = (0, 0) + i.size
            i = i.crop(cadre)
        i.save(S + n + ".webp", quality=q, method=6)
        print(n, i.size, [round(v / 4, 2) for v in cadre] if cadre else "")
    b.close()
