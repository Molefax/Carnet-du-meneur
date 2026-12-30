#!/usr/bin/env python3
"""Dessine les décors, d'après dessins/decors/*.js.

    python3 dessins/decor.py idiot ange        bandeau t- et fond c- de ces lieux
    python3 dessins/decor.py v:ange            image fixe de victoire
    ajouter --installer pour remplacer les images de img/ ; sinon les essais restent dans construit/decors/

Un décor est une fonction de FD : t_<lieu>() pour le bandeau (repère 200 x 92), c_<lieu>() pour le fond et v_<camp>()
pour la victoire (repère 200 x 430). Elle renvoie du SVG. kit.js et kit2.js ont les formes de base (p, c, l, g, glow, lin…),
dark*.js les personnages. Si un nom existe deux fois, le dernier fichier gagne : une retouche va dans un nouveau fondsN.js.
Les morceaux des victoires animées (x?_<camp>) sont dans fonds9.js.
"""
import os, sys
from PIL import Image
from playwright.sync_api import sync_playwright
from commun import R, dessins, fini

noms = [a for a in sys.argv[1:] if not a.startswith("--")]
S = R + ("/img" if "--installer" in sys.argv else "/construit/decors")
os.makedirs(S, exist_ok=True)
with sync_playwright() as p:
    b = p.chromium.launch()
    g = b.new_page(viewport={"width": 1200, "height": 552})
    g.on("pageerror", lambda e: print("ERREUR", str(e)[:300]))
    g.set_content("<style>body{margin:0;background:#000}svg{display:block}</style><body><script>" + dessins() + "</script></body>")
    for n in noms:
        # sorte, hauteur, largeur finale, qualité
        for k, H, L, Q in ([("v", 430, 800, 78)] if n.startswith("v:") else [("t", 92, 1000, 78), ("c", 430, 720, 76)]):
            lieu = n.replace("v:", "")
            g.set_viewport_size({"width": 1200, "height": H * 6})
            g.evaluate("([i,h])=>{document.body.innerHTML=fd(i,h)}", [f"{k}_{lieu}", H])
            brut = R + "/construit/brut.png"
            g.screenshot(path=brut)
            fini(brut, brut, vig=0, L=1000 if H == 92 else 900, grain=4 if H == 92 else 3, r=2)
            i = Image.open(brut).convert("RGB")
            f = f"{S}/{k}-{lieu}.webp"
            i.resize((L, round(i.height * L / i.width)), Image.LANCZOS).save(f, "webp", quality=Q, method=6)
            print(os.path.relpath(f, R), os.path.getsize(f) // 1000, "Ko")
    b.close()
