#!/usr/bin/env python3
"""Parties jouées au hasard, mais toujours les mêmes : hasard et horloge sont fixés.

    python3 tests/hasard.py                 joue la version construite et la compare à tests/attendu.json
    python3 tests/hasard.py --note          enregistre le résultat actuel comme référence
    python3 tests/hasard.py --contre DOSSIER   compare écran par écran avec une autre version

Chaque graine part de l'accueil et touche des boutons au hasard. À chaque appui, tout l'écran est résumé
en une empreinte. Une empreinte différente = quelque chose a changé à l'écran : le premier écart est montré.
"""
import argparse, difflib, json, os, re, sys, time
from concurrent.futures import ProcessPoolExecutor

ICI = os.path.dirname(os.path.abspath(__file__))
DEFAUT = os.path.join(ICI, "..")
ATTENDU = os.path.join(ICI, "attendu.json")

# avant tout script de la page : hasard et horloge fixés
FIXE = """(()=>{let g;window.__graine=()=>g=GRAINE*7919+13;__graine();Math.random=()=>{g=g+0x6D2B79F5|0;let t=Math.imul(g^g>>>15,1|g);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
let t=1767052800000;const D=Date;window.__avance=n=>t+=n;
window.Date=class extends D{constructor(...a){a.length?super(...a):super(t)}static now(){return t}};
window.__err=[];addEventListener('error',e=>__err.push(String(e.message)))})()"""

SINGE = r"""([graine,pas,stop])=>{let g=graine*104729+7;const r=()=>{g=g+0x6D2B79F5|0;let t=Math.imul(g^g>>>15,1|g);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296},au=l=>l[Math.floor(r()*l.length)];
const NON=new Set(['sv','svp','copie','exp','imp','tout','photos','phret','phno','phok','cacher','stop','veille','hist','menu','suppr','regl','rest','restno','trun','lance','victoire','zero','memes','neuve','again']);
const emp=s=>{let h=5381;for(let i=0;i<s.length;i++)h=(h*33^s.charCodeAt(i))>>>0;return h.toString(36)};
const vu=e=>e.offsetParent!==null||e.closest('dialog[open]');__graine();const lourd={chrono:.1,capo:.2,tambo:.2,evl:.25,undo:.25,tab:.25,acc:.4,pli:.3,cpp:.15,cpm:.15,tplus:.1,tmin:.1,aide:.3,goto:.4,evp:.6};const trace=[],vus={};let dernier='';
const etat=()=>(['hd','nav','m','ft','dlg'].map(i=>{const e=document.getElementById(i);return e?i+'|'+e.className+'|'+(e.hidden?1:0)+'|'+(e.open?1:0)+'|'+e.innerHTML:''}).join('\n')+'|'+document.body.style.cssText).replaceAll(document.baseURI.replace(/[^/]*$/,''),'');
for(let n=0;n<pas;n++){__avance(7000);const d=document.querySelector('dialog[open]'),zone=d||document;
  let b=[...zone.querySelectorAll('button[data-a]:not([disabled])')].filter(e=>vu(e)&&!NON.has(e.dataset.a));
  if(!d&&n<1)b=[...document.querySelectorAll('[data-a=neuve]')];
  const av=b.filter(e=>e.closest('#ft')&&e.classList.contains('main')),c=x=>b.filter(e=>e.dataset.a===x);
  let e;const x=r();
  if(!d&&c('auto').length&&n<3)e=au(c('auto'));
  else if(!d&&c('more').length&&n<16&&x<.8){const s=document.getElementById('va');if(graine%3===0&&n===4&&s){s.value=s.options[1+graine/3%(s.options.length-1)|0].value;s.dispatchEvent(new Event('change',{bubbles:true}));e=null;dernier='variante '+s.value}else e=au(x<.5?c('more'):c('less').length?c('less'):c('more'))}
  else if(d&&c('close').length&&x<.35)e=c('close')[0];
  else if(!d&&c('demo').length&&x<.7)e=c('demo')[0];
  else if(!d&&av.length&&x<.42)e=av[0];
  else if(!d&&x>.97&&c('undo').length)e=c('undo')[0];
  else if(!d&&x>.93){const s=[...document.querySelectorAll('#m select,#m input[type=checkbox]')].filter(vu);if(s.length){const q=au(s);if(q.tagName==='SELECT'){q.value=au([...q.options]).value}else q.checked=!q.checked;q.dispatchEvent(new Event('change',{bubbles:true}));e=null;dernier=q.id||q.dataset.c}}
  if(e===undefined){const l=b.filter(e=>r()<(lourd[e.dataset.a]??1));e=au(l.length?l:b)}
  if(e){dernier=e.dataset.a+' '+(e.dataset.v||'');vus[e.dataset.a]=(vus[e.dataset.a]||0)+1;e.click()}else if(e===undefined&&d)d.close();
  const s=etat();if(n===stop)return{html:s,geste:dernier};trace.push(emp(s))}
return{trace,vus,err:__err,geste:dernier}}"""


def joue(dossier, graine, pas, stop=-1):
    from playwright.sync_api import sync_playwright
    with sync_playwright() as p:
        b = p.chromium.launch(args=["--js-flags=--no-maglev --no-turbofan"])  # le compilateur à la volée change parfois l’ordre des tirages
        g = b.new_page(viewport={"width": 390, "height": 844})
        g.route(re.compile("^https?:"), lambda r: r.abort())
        g.add_init_script(FIXE.replace("GRAINE", str(graine)))
        g.goto("file://" + os.path.abspath(dossier) + "/index.html", wait_until="load")
        o = g.evaluate(SINGE, [graine, pas, stop])
        b.close()
    return o


def _joue(a):
    return joue(*a)


def toutes(dossier, graines, pas):
    with ProcessPoolExecutor(min(6, os.cpu_count() or 2)) as ex:
        return dict(zip(map(str, graines), ex.map(_joue, [(dossier, g, pas) for g in graines])))


def ecart(a, b):
    """premier endroit où deux écrans diffèrent, balise par balise"""
    c = lambda s: re.sub(r"(<)", r"\n\1", s).split("\n")
    l = [x for x in difflib.unified_diff(c(a), c(b), lineterm="", n=1) if x[:1] in "+-" and x[:3] not in ("+++", "---")]
    return "\n".join("      " + x[:260] for x in l[:14])


def main():
    p = argparse.ArgumentParser()
    p.add_argument("dossier", nargs="?", default=DEFAUT)
    p.add_argument("--note", action="store_true")
    p.add_argument("--vus", action="store_true", help="liste les boutons touchés")
    p.add_argument("--contre")
    p.add_argument("--graines", type=int, default=60)
    p.add_argument("--pas", type=int, default=420)
    o = p.parse_args()
    t = time.time()
    G = range(1, o.graines + 1)
    R = toutes(o.dossier, G, o.pas)
    vus = {}
    for x in R.values():
        for k, n in x["vus"].items():
            vus[k] = vus.get(k, 0) + n
    err = sorted({e for x in R.values() for e in x["err"]})
    print(f"{o.graines} parties, {sum(vus.values())} appuis, {len(vus)} boutons différents, {time.time()-t:.0f} s")
    if o.vus:
        print(" ".join(f"{k}:{n}" for k, n in sorted(vus.items(), key=lambda x: -x[1])))
    if err:
        print("ERREURS dans la page :", *err[:8], sep="\n  ")
    if o.note:
        json.dump({k: x["trace"] for k, x in R.items()}, open(ATTENDU, "w"), separators=(",", ":"))
        print("référence enregistrée")
        return 1 if err else 0
    ref = {k: x["trace"] for k, x in toutes(o.contre, G, o.pas).items()} if o.contre else json.load(open(ATTENDU))
    faux = 0
    for k, x in R.items():
        i = next((i for i, (a, b) in enumerate(zip(ref.get(k, []), x["trace"])) if a != b), -1)
        if i < 0:
            continue
        faux += 1
        if faux > 3:
            continue
        n = joue(o.dossier, int(k), o.pas, i)
        print(f"  graine {k} : premier écart à l'appui {i} (« {n['geste']} »)")
        if o.contre:
            print(ecart(joue(o.contre, int(k), o.pas, i)["html"], n["html"]))
    print("écrans identiques" if not faux else f"{faux} partie(s) avec un écart. Voulu ? --note enregistre la nouvelle référence.")
    return 1 if faux or err else 0


if __name__ == "__main__":
    sys.exit(main())
