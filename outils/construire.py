#!/usr/bin/env python3
"""Construit l'appli à partir de source/ et de img/.

    python3 outils/construire.py

Écrit à la racine ce que GitHub Pages met en ligne (index.html, sw.js, manifest.webmanifest) et dans construit/ :
  construit/artefact/  la même appli pour claude.ai : index.html seul, les images y sont déjà
  construit/essai/     version lisible, avec window.__e(code) pour les tests
Sans esbuild, tout marche quand même : la page est seulement plus lourde.
"""
import glob, hashlib, json, os, re, shutil, subprocess, sys

R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
os.chdir(R)
ESBUILD = shutil.which("esbuild") or next(
    iter(glob.glob("/opt/*/node_modules/.bin/esbuild") + glob.glob("node_modules/.bin/esbuild")), None)


def lis(f):
    return open(f, encoding="utf8").read()


def ecris(f, t):
    os.makedirs(os.path.dirname(f) or ".", exist_ok=True)
    open(f, "w", encoding="utf8").write(t)


def reduit(t, sorte):
    if not ESBUILD:
        return t
    r = subprocess.run([ESBUILD, "--minify", "--charset=utf8", "--target=es2022,chrome111,safari16.4", f"--loader={sorte}"],
                       input=t, capture_output=True, text=True)
    if r.returncode:
        sys.exit(r.stderr)
    return r.stdout.strip()


# ---------- le code : tous les fichiers bout à bout, dans l'ordre de leur numéro, dans un même bloc
images = sorted(os.path.basename(f)[:-5] for f in glob.glob("img/*.webp"))
liste = json.dumps([i for i in images if not i.startswith("fond")])
modules = sorted(glob.glob("source/js/*.js"))
script = "\n".join(f"// ===== {os.path.basename(f)}\n{lis(f)}" for f in modules).replace("LISTE_IMAGES", liste)
style = lis("source/style.css")
page = lis("source/page.html")


def monte(sorte, script, style):
    """sorte : SITE pour GitHub, ARTEFACT pour claude.ai ; les blocs <!-- AUTRE ... --> disparaissent"""
    p = re.sub(r"<!-- " + sorte + r"\s(.*?)\s*-->\n", lambda m: m.group(1).strip() + "\n", page, flags=re.S)
    p = re.sub(r"<!-- (SITE|ARTEFACT)\s.*?-->\n", "", p, flags=re.S)
    return p.replace("/* STYLE */", style).replace("/* SCRIPT */", "\n" + script + "\n")


bloc = lambda js: "{\n" + js + "\n}"
# les adresses écrites dans le code ne doivent pas fermer la balise <script>
assert "</script" not in script, "le code contient </script"
leger, styleg = reduit(bloc(script), "js"), reduit(style, "css")
ecris("index.html", monte("SITE", leger, styleg))
ecris("construit/artefact/index.html", monte("ARTEFACT", leger, styleg))
essai = bloc(script.replace("else start(hot?.data);", "else start(hot?.data);\nwindow.__e = code => eval(code);"))
ecris("construit/essai/index.html", monte("ARTEFACT", essai, style))
if not os.path.exists("construit/essai/img"):
    os.symlink("../../img", "construit/essai/img")

# ---------- installation sur le téléphone et hors ligne
ecris("manifest.webmanifest", json.dumps({
    "name": "Carnet du meneur", "short_name": "Carnet", "lang": "fr", "start_url": "./", "scope": "./",
    "display": "standalone", "orientation": "portrait", "background_color": "#0a1117", "theme_color": "#0a1117",
    "icons": [{"src": f"{q}-{n}.png", "sizes": f"{n}x{n}", "type": "image/png", "purpose": p}
              for n in (192, 512) for q, p in (("icone", "any"), ("icone-ronde", "maskable"))]}, ensure_ascii=False, indent=1))
empreinte = lambda f: hashlib.md5(open(f, "rb").read()).hexdigest()[:8]
fichiers = {f"img/{i}.webp": empreinte(f"img/{i}.webp") for i in images}
fichiers |= {f: empreinte(f) for f in sorted(glob.glob("icone*.png"))}
ecris("sw.js", lis("source/sw.js").replace("LISTE_FICHIERS", json.dumps(fichiers)))

print(f"{len(modules)} fichiers, {script.count(chr(10))} lignes ; page de {os.path.getsize('index.html') // 1000} Ko"
      + ("" if ESBUILD else " (esbuild absent : non allégée)") + f", {len(images)} images")
