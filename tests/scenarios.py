#!/usr/bin/env python3
"""Rejoue chaque scénario de tests/scenarios/ et compare ce qu'il affiche avec tests/scenarios/<nom>.txt.

    python3 tests/scenarios.py                  tous
    python3 tests/scenarios.py colosse recit    seulement ceux-là
    python3 tests/scenarios.py --note colosse   enregistre le résultat actuel comme bon
    python3 tests/scenarios.py --captures DIR   garde les captures d'écran prises par les scénarios

Un scénario est un script Playwright : APPLI est le dossier de l'appli à tester, window.__e(code) exécute du code
dans la page (S, H, A… y sont visibles). Hasard et horloge sont fixés, le résultat est donc toujours le même.
"""
import argparse, contextlib, difflib, glob, io, os, random, re, shutil, sys, tempfile, time, traceback
from concurrent.futures import ProcessPoolExecutor

ICI = os.path.dirname(os.path.abspath(__file__))
DEFAUT = os.path.join(ICI, "..", "construit", "essai")
FIXE = """(()=>{let g=5;Math.random=()=>{g=g+0x6D2B79F5|0;let t=Math.imul(g^g>>>15,1|g);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const D=Date,d=D.now(),b=1767052800000;window.Date=class extends D{constructor(...a){a.length?super(...a):super(window.Date.now())}static now(){return b+Math.floor((D.now()-d)/60000)*60000}};
addEventListener('DOMContentLoaded',()=>document.head.insertAdjacentHTML('beforeend','<style>.rl{content-visibility:visible!important}</style>'))})()"""


def joue(a):
    nom, dossier, captures = a
    from playwright.sync_api import Browser
    vrais = Browser.new_context, Browser.new_page

    def prepare(cible):
        cible.add_init_script(FIXE)
        cible.route(re.compile("^https:"), lambda r: r.abort())
        return cible

    Browser.new_context = lambda s, **k: prepare(vrais[0](s, **k))
    Browser.new_page = lambda s, **k: prepare(vrais[1](s, **k))
    tmp, avant, s = tempfile.mkdtemp(), os.getcwd(), io.StringIO()
    appli = os.path.join(tmp, "appli")
    os.mkdir(appli)
    shutil.copy(os.path.join(dossier, "index.html"), appli)
    os.symlink(os.path.realpath(os.path.join(dossier, "img")), os.path.join(appli, "img"))
    os.chdir(tmp)
    random.seed(5)
    t = time.time()
    try:
        code = open(os.path.join(ICI, "scenarios", nom + ".py"), encoding="utf8").read()
        with contextlib.redirect_stdout(s):
            exec(compile(code, nom + ".py", "exec"), {"__name__": "__main__", "APPLI": appli})
        err = ""
    except BaseException as e:  # court : la ligne du scénario, puis la cause
        l = [x.lineno for x in traceback.extract_tb(e.__traceback__) if x.filename == nom + ".py"]
        err = f"        ligne {l[-1] if l else '?'} : {type(e).__name__} " + " ".join(str(e).split())[:300]
    finally:
        Browser.new_context, Browser.new_page = vrais
        os.chdir(avant)
    if captures:
        d = os.path.join(captures, nom)
        os.makedirs(d, exist_ok=True)
        for f in glob.glob(tmp + "/*.png"):
            shutil.copy(f, d)
    shutil.rmtree(tmp, ignore_errors=True)
    return nom, s.getvalue().replace(appli, "APPLI"), err, time.time() - t


def main():
    p = argparse.ArgumentParser()
    p.add_argument("noms", nargs="*")
    p.add_argument("--note", action="store_true")
    p.add_argument("--dossier", default=DEFAUT)
    p.add_argument("--captures")
    o = p.parse_args()
    noms = o.noms or sorted(os.path.basename(f)[:-3] for f in glob.glob(ICI + "/scenarios/*.py"))
    faux, debut = [], time.time()
    with ProcessPoolExecutor(min(5, (os.cpu_count() or 2) + 1), max_tasks_per_child=1) as ex:
        for nom, sortie, err, t in ex.map(joue, [(n, o.dossier, o.captures) for n in noms]):
            f = f"{ICI}/scenarios/{nom}.txt"
            bon = open(f, encoding="utf8").read() if os.path.exists(f) else ""
            if err:
                faux.append(nom)
                print(f"RATÉ    {nom}\n{err}")
            elif o.note:
                open(f, "w", encoding="utf8").write(sortie)
                print(f"noté    {nom} ({sortie.count(chr(10))} lignes, {t:.0f} s)")
            elif sortie != bon:
                faux.append(nom)
                print(f"ÉCART   {nom}")
                d = [x for x in difflib.unified_diff(bon.split("\n"), sortie.split("\n"), lineterm="", n=0) if x[:1] in "+-" and x[:3] not in ("+++", "---")]
                print("\n".join("        " + x[:230] for x in d[:12]))
    print(f"{len(noms)} scénarios, {time.time() - debut:.0f} s : " + ("tout est bon" if not faux else "à voir : " + " ".join(faux)))
    return 1 if faux else 0


if __name__ == "__main__":
    sys.exit(main())
