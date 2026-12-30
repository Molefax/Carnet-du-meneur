#!/usr/bin/env python3
"""Installe la carte d'un rôle à partir d'une image (Gemini, photo…).

    python3 dessins/carte.py voyante image.png [haut]

Recadre en 5:6 (800 x 960). haut va de 0 (garder le haut) à 1 (garder le bas), 0.4 par défaut. Cartes spéciales :
infecte, loupne (Enfant Sauvage transformé), ancien1, marion1, colosse1, singe1, autre (rôles maison).
"""
import os, sys
from PIL import Image

R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
nom, f = sys.argv[1:3]
haut = float(sys.argv[3]) if len(sys.argv) > 3 else 0.4
c = f"{R}/img/{nom}.webp"
assert os.path.exists(c), f"aucune carte ne s'appelle {nom}"
a = Image.open(f).convert("RGB")
L, H = a.size
if L / H > 5 / 6:
    l = H * 5 / 6
    zone = ((L - l) / 2, 0, (L + l) / 2, H)
else:
    h = L * 6 / 5
    zone = (0, (H - h) * haut, L, (H - h) * haut + h)
a.resize((800, 960), Image.LANCZOS, box=zone).save(c, "webp", quality=78, method=6)
print(f"img/{nom}.webp, d'après {L} x {H}. Il reste à lancer outils/tout.py")
