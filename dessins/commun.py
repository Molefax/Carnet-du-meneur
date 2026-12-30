"""Ce que decor.py et morceaux.py partagent : le code des dessins, et la finition des images."""
import glob, os, re
import cv2
import numpy as np

R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def dessins():
    """tout dessins/decors/, dans l'ordre, et fd(nom, hauteur) qui renvoie le SVG d'un dessin de FD"""
    def rang(f):
        m = re.match(r"(kit|dark|fonds)(\d*)", os.path.basename(f))
        return ["kit", "dark", "fonds"].index(m[1]), int(m[2] or 0)

    js = "".join(open(f, encoding="utf8").read() for f in sorted(glob.glob(R + "/dessins/decors/*.js"), key=rang))
    # le hasard d'un dessin dépend de son nom : il est toujours le même
    js += """
const fd=(id,h)=>{U=9000;U0=7;D=[];seed=id.split('').reduce((a,x)=>a*31+x.charCodeAt(0)|0,77)&0x7ffffff||1;const x=FD[id]();
return`<svg viewBox="0 0 200 ${h}" xmlns="http://www.w3.org/2000/svg" style="width:1200px;height:${h*6}px"><defs>${D.join('')}</defs>${x}</svg>`};"""
    return js.replace('height="360"', 'height="560"')  # flous jusqu'en bas des grands fonds


def _peinture(a, r):
    """filtre de Kuwahara : aplats de peinture, contours gardés"""
    a = a.astype(np.float32)
    k, gris = r + 1, cv2.cvtColor(a, cv2.COLOR_BGR2GRAY)
    mieux = sortie = None
    for ancre in ((0, 0), (r, 0), (0, r), (r, r)):
        m = cv2.boxFilter(a, -1, (k, k), anchor=ancre)
        mg = cv2.boxFilter(gris, -1, (k, k), anchor=ancre)
        v = cv2.boxFilter(gris * gris, -1, (k, k), anchor=ancre) - mg * mg
        if sortie is None:
            sortie, mieux = m.copy(), v
        else:
            t = v < mieux
            sortie[t] = m[t]
            mieux = np.minimum(mieux, v)
    return sortie


def fini(source, but, peint=0.55, r=3, grain=5, vig=0.75, L=600):
    """peinture, lueur, vignette, grain ; L largeur finale"""
    a = cv2.imread(source).astype(np.float32)
    h, w = a.shape[:2]
    a = a * (1 - peint) + _peinture(a, r) * peint
    petit = cv2.resize(a, (w // 4, h // 4), interpolation=cv2.INTER_AREA)
    lueur = cv2.resize(cv2.GaussianBlur(np.clip(petit - 120, 0, None), (0, 0), 9), (w, h))
    a = 255 - (255 - a) * (1 - np.clip(lueur * 0.75, 0, 255) / 255)
    y, x = np.mgrid[0:h, 0:w].astype(np.float32)
    d = np.hypot((x / w - 0.5) / 0.62, (y / h - 0.48) / 0.66)
    a *= (1 - vig * np.clip((d - 0.45) / 0.75, 0, 1) ** 1.6)[..., None]
    n = np.random.default_rng(3).normal(0, 1, (h // 2, w // 2)).astype(np.float32)
    a += cv2.resize(cv2.GaussianBlur(n, (0, 0), 0.7), (w, h))[..., None] * grain
    a = 255 * (np.clip(a, 0, 255) / 255) ** 1.04
    a = np.clip(np.rint(cv2.resize(a, (L, int(L * h / w)), interpolation=cv2.INTER_AREA)), 0, 255)
    cv2.imwrite(but, a.astype(np.uint8))
