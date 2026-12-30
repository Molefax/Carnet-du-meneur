#!/usr/bin/env python3
"""Construit, relit et teste tout. À lancer avant chaque envoi :  python3 outils/tout.py   (environ 5 minutes)
    --vite   sans les scénarios : construction, relecture, 60 parties au hasard (1 minute)"""
import os, subprocess, sys, time

os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
E = [["python3", "outils/construire.py"], ["node", "outils/verifie.js"], ["python3", "tests/hasard.py"]]
if "--vite" not in sys.argv:
    E += [["python3", "tests/hors_ligne.py"], ["python3", "tests/scenarios.py"]]
rates = []
for e in E:
    t = time.time()
    r = subprocess.run(e, capture_output=True, text=True)
    l = [x for x in (r.stdout + ("" if r.returncode == 0 else r.stderr)).strip().split("\n") if "proxy" not in x]
    print(f"[{'ok' if r.returncode == 0 else 'RATÉ'}] {e[1]} ({time.time() - t:.0f} s)\n    " + "\n    ".join(l[-1:] if r.returncode == 0 else l[-30:]), flush=True)
    if r.returncode:
        rates.append(e[1])
        if e[1].endswith("construire.py"):
            break
print("\nTOUT EST BON" if not rates else "\nÀ VOIR : " + ", ".join(rates))
sys.exit(1 if rates else 0)
