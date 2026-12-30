#!/usr/bin/env python3
"""Hors ligne et mises à jour, avec un vrai petit serveur.   python3 tests/hors_ligne.py [ancienne_version]

Première visite, coupure du réseau, réseau très lent, puis nouvelle version où une seule image a changé.
Avec un dossier en plus, on part de cette ancienne version déjà installée sur le téléphone.
"""
import collections, http.server, os, re, shutil, sys, tempfile, threading, time
from playwright.sync_api import sync_playwright

R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
vus, lent, coupe = collections.Counter(), [0], [False]
tmp = tempfile.mkdtemp()


class S(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *a):
        super().__init__(*a, directory=tmp)

    def do_GET(self):
        if coupe[0]:  # set_offline ne coupe pas sw.js : c'est le serveur qui ne répond plus
            self.close_connection = True
            return self.connection.close()
        vus[self.path] += 1
        if lent[0] and "img" not in self.path:
            time.sleep(lent[0])
        try:
            super().do_GET()
        except OSError:
            pass

    def log_message(self, *a):
        pass


def pose(d):
    for f in os.listdir(d):
        if f == "img" or re.search(r"\.(html|js|png|webmanifest)$", f):
            c = os.path.join(tmp, f)
            shutil.rmtree(c, ignore_errors=True) if f == "img" else None
            (shutil.copytree if f == "img" else shutil.copy)(os.path.join(d, f), c)


srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), S)
threading.Thread(target=srv.serve_forever, daemon=True).start()
U = f"http://127.0.0.1:{srv.server_port}/"
rate = []


def verif(nom, ok, d=""):
    print(("ok     " if ok else "RATÉ   ") + nom, d)
    None if ok else rate.append(nom)


CACHES = "async()=>Object.fromEntries(await Promise.all((await caches.keys()).map(async k=>[k,(await(await caches.open(k)).keys()).length])))"
NB = len([f for f in os.listdir(R + "/img")]) + 4
with sync_playwright() as p:
    b = p.chromium.launch()
    x = b.new_context(viewport={"width": 390, "height": 844})
    # surtout pas de x.route() ici : Playwright réinstallerait sw.js à chaque page, contrairement à un vrai téléphone
    g = x.new_page()
    err = []
    g.on("pageerror", lambda e: err.append(str(e)[:200]))

    def attend(n, t=20):
        f = time.time() + t
        while time.time() < f:
            c = g.evaluate(CACHES)
            if c.get("carnet-images") == n and len([k for k in c if re.match(r"carnet-[0-9a-f]{8}$", k)]) == 0:
                break
            time.sleep(0.2)
        return c

    if len(sys.argv) > 1:
        pose(sys.argv[1])
        g.goto(U)
        g.evaluate("navigator.serviceWorker.ready")
        time.sleep(4)
        print("       ancienne version :", g.evaluate(CACHES))
    pose(R)
    vus.clear()
    g.goto(U)
    c = attend(NB)
    verif("installation, images rangées", c.get("carnet-images") == NB, c)
    time.sleep(1.5)
    double = [k for k, n in vus.items() if "img/" in k and n > 1]
    verif("aucune image téléchargée deux fois", not double, f"{sum(n for k, n in vus.items() if 'img/' in k)} demandes")

    srv_ok = vus.copy()
    coupe[0] = True
    g.reload()
    g.locator("[data-a=neuve]").click()
    verif("hors ligne : l'appli s'ouvre", g.locator("[data-a=auto]").count() == 3)
    cassees = g.evaluate("""async()=>{const l=[...IMAGES_];let n=0;for(const u of l){const i=new Image();i.src=u;try{await i.decode()}catch{n++}}return n}""".replace("IMAGES_", "(await(await caches.open('carnet-images')).keys()).map(r=>r.url.split('?')[0])"))
    verif("hors ligne : toutes les images s'affichent", cassees == 0, f"{cassees} cassée(s)")
    coupe[0] = False

    s = open(tmp + "/sw.js").read()
    open(tmp + "/sw.js", "w").write(re.sub(r'("img/loup\.webp": ")\w+', r"\g<1>nouvelle", s))
    shutil.copy(R + "/img/voyante.webp", tmp + "/img/loup.webp")
    vus.clear()
    g.goto(U)
    time.sleep(3)
    im = [k for k in vus if "img/" in k]
    verif("mise à jour : une seule image retéléchargée", im == ["/img/loup.webp?nouvelle"], im[:4])
    c = attend(NB)
    verif("mise à jour : l'ancienne image est effacée", c.get("carnet-images") == NB, c)

    lent[0] = 6
    t = time.time()
    g.goto(U, wait_until="domcontentloaded")
    t = time.time() - t
    lent[0] = 0
    verif("réseau très lent : la copie du téléphone sert après 2,5 s", 2 < t < 4, f"{t:.1f} s")
    verif("aucune erreur", not err, err)
    b.close()
shutil.rmtree(tmp)
sys.exit(1 if rate else 0)
