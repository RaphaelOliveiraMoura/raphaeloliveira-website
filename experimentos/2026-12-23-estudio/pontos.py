# Tira do modelo do Camp Nou só uma nuvem de pontos: posição e cor. Da raiz:
# blender -b --python experimentos/2026-12-23-estudio/pontos.py
# Sai pontos.bin: 8 bytes por ponto (x, y, z em int16 sobre 160 m, cor em RGB565), já embaralhado, então
# ler só o começo do arquivo dá o estádio inteiro com menos pontos.
import os, re, bpy, numpy as np
RAIZ = os.getcwd(); ORIGEM = RAIZ + "/../campnou-3d/public/modelo/"; SAI = RAIZ + "/assets/conceitos/estudio/pontos.bin"
FORA = re.compile(r"^(chao|predios|telhados|arvores|cidade|serra|postes|gente|gruas|luz_obra|obra_|plataforma_tv_gente)")
N_ASSENTO, N_CASCA, N_CAMPO = 15000, 13000, 4000
rng = np.random.default_rng(7)
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=ORIGEM + "campnou.glb")
tri, cores = [], []
for o in bpy.data.objects:
    if o.type != "MESH" or FORA.match(o.name) or (o.parent and FORA.match(o.parent.name)): continue
    m = o.data; m.calc_loop_triangles()
    v = np.empty(len(m.vertices) * 3, "f"); m.vertices.foreach_get("co", v); v = v.reshape(-1, 3)
    M = np.array(o.matrix_world); v = v @ M[:3, :3].T + M[:3, 3]
    t = np.empty(len(m.loop_triangles) * 3, "i"); m.loop_triangles.foreach_get("vertices", t); t = v[t.reshape(-1, 3)]
    a = np.linalg.norm(np.cross(t[:, 1] - t[:, 0], t[:, 2] - t[:, 0]), axis=1) / 2
    print("MALHA", o.name, len(t), round(float(a.sum())), v.min(0).round(), v.max(0).round())
    tri.append(t); cores.append(a)
t = np.concatenate(tri); a = np.concatenate(cores)
r = np.abs(t.mean(1)); a[(r[:, 0] > 158) | (r[:, 1] > 158) | (t.mean(1)[:, 2] < .2)] = 0
i = rng.choice(len(t), N_CASCA, p=a / a.sum()); u = rng.random((N_CASCA, 2)); f = u.sum(1) > 1; u[f] = 1 - u[f]
casca = t[i, 0] + (t[i, 1] - t[i, 0]) * u[:, :1] + (t[i, 2] - t[i, 0]) * u[:, 1:]
cc = np.array([.86, .80, .70]) * (.62 + .38 * rng.random((N_CASCA, 1)))
b = np.fromfile(ORIGEM + "assentos.bin", "u1"); n = len(b) // 28
F = np.frombuffer(b[:n * 16].tobytes(), "<f4").reshape(-1, 4); Q = np.frombuffer(b[n * 16:n * 28].tobytes(), "<u2").reshape(-1, 6)
i = rng.choice(n, N_ASSENTO, replace=False); ass = F[i, :3].copy(); ass[:, 2] += .6; ca = (Q[i, :3] / 65535.) ** (1 / 2.2)
print("ASSENTOS", n, ass.min(0), ass.max(0), ca.mean(0))
c = np.stack([rng.uniform(-52.5, 52.5, N_CAMPO), rng.uniform(-34, 34, N_CAMPO), np.full(N_CAMPO, .4)], 1)
cg = np.where((np.floor((c[:, :1] + 52.5) / 7.5) % 2) > 0, [[.20, .56, .22]], [[.28, .68, .28]])
# as linhas do campo, senão o verde vira um borrão
L = []
for x0, y0, x1, y1 in [(-52, -33.5, 52, -33.5), (-52, 33.5, 52, 33.5), (-52, -33.5, -52, 33.5), (52, -33.5, 52, 33.5), (0, -33.5, 0, 33.5)] + [(s * 52, -20, s * 36, -20) for s in (-1, 1)] + [(s * 52, 20, s * 36, 20) for s in (-1, 1)] + [(s * 36, -20, s * 36, 20) for s in (-1, 1)]:
    k = np.linspace(0, 1, int(np.hypot(x1 - x0, y1 - y0) / .8)); L.append(np.stack([x0 + (x1 - x0) * k, y0 + (y1 - y0) * k, np.full(len(k), .7)], 1))
k = np.linspace(0, 6.283, 72); L.append(np.stack([9.15 * np.cos(k), 9.15 * np.sin(k), np.full(72, .7)], 1)); L = np.concatenate(L)
P = np.concatenate([casca, ass, c, L]); C = np.concatenate([cc, ca, cg, np.ones_like(L)]).clip(0, 1)
o = rng.permutation(len(P)); P, C = P[o], C[o]
s = np.empty((len(P), 4), "<i2"); s[:, :3] = (P.clip(-160, 160) / 160 * 32767).round()
c16 = ((C[:, 0] * 31).round().astype(int) << 11) | ((C[:, 1] * 63).round().astype(int) << 5) | (C[:, 2] * 31).round().astype(int); s[:, 3] = c16.astype("<u2").view("<i2")
s.tofile(SAI); print("PONTOS", len(P), os.path.getsize(SAI), P.min(0), P.max(0))
