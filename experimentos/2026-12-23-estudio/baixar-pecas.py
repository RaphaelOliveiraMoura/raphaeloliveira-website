"""Baixa do Poly Haven (CC0) as peças e texturas do estúdio, em 1k. Da raiz: python3 experimentos/2026-12-23-estudio/baixar-pecas.py
Vão para assets/conceitos/ph/ (fora do git)."""
import json, os, sys, urllib.request
from concurrent.futures import ThreadPoolExecutor
DEST = "assets/conceitos/ph"
MODELOS = ["mid_century_lounge_chair", "desk_lamp_arm_01", "potted_plant_02", "potted_plant_04", "dirty_football", "modern_wooden_cabinet"]
TEXTURAS = sys.argv[1:]
def pega(url):
    return urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": "studio-prototype/1.0"}), timeout=60).read()
def grava(par):
    url, dest = par
    if not os.path.exists(dest):
        os.makedirs(os.path.dirname(dest), exist_ok=True)
        open(dest, "wb").write(pega(url))
fila = []
for m in MODELOS:
    g = json.loads(pega(f"https://api.polyhaven.com/files/{m}"))["gltf"]["1k"]["gltf"]
    fila.append((g["url"], f"{DEST}/{m}/{m}.gltf"))
    fila += [(v["url"], f"{DEST}/{m}/{k}") for k, v in g["include"].items()]
for t in TEXTURAS:
    f = json.loads(pega(f"https://api.polyhaven.com/files/{t}"))
    for tipo, nome in (("Diffuse", "cor"), ("Rough", "rug"), ("nor_gl", "nor")):
        if tipo in f: fila.append((f[tipo]["1k"]["jpg"]["url"], f"{DEST}/{t}/{nome}.jpg"))
with ThreadPoolExecutor(8) as ex: list(ex.map(grava, fila))
print(len(fila), "arquivos")
