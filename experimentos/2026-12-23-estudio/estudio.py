"""Monta o estúdio, grava a luz das três visitas e exporta para a página.
Da raiz do repo:
  blender -b -P experimentos/2026-12-23-estudio/estudio.py -- --previa            # três renders de conferência
  nexus gpu rodar --ferramenta blender -- blender -b -P experimentos/2026-12-23-estudio/estudio.py -- --gravar   # luz + GLB
Metros; X direita, Y para a janela, Z para cima. As peças vêm do baixar-pecas.py."""
import bpy, bmesh, json, math, os, sys, random, time
import numpy as np
from mathutils import Vector, Matrix
ARGS = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
A = os.path.abspath("assets/conceitos"); PH = A + "/ph"; SAI = A + "/estudio"; os.makedirs(SAI, exist_ok=True)
random.seed(7)
bpy.ops.wm.read_factory_settings(use_empty=True)
cena = bpy.context.scene
X0, X1, Y0, Y1, H = -4.0, 4.0, -4.6, 3.0, 3.3

# ---------- materiais ----------
mats = {}
def escurecer(tex, f):
    d = f"{PH}/{tex}-escura"
    if not os.path.exists(d + "/cor.jpg"):
        import shutil; shutil.copytree(f"{PH}/{tex}", d); im = bpy.data.images.load(d + "/cor.jpg"); a = np.empty(len(im.pixels), np.float32); im.pixels.foreach_get(a)
        a = a.reshape(-1, 4); a[:, :3] = a[:, :3] * np.array(f, np.float32); im.pixels.foreach_set(a.ravel()); im.save(); bpy.data.images.remove(im)
    return tex + "-escura"
def mat(nome, cor=(.8, .8, .8), rug=.6, metal=0, tex=None, emite=0):
    if nome in mats: return mats[nome]
    m = bpy.data.materials.new(nome); m.use_nodes = True; n = m.node_tree.nodes; l = m.node_tree.links; p = n["Principled BSDF"]
    p.inputs["Base Color"].default_value = (*cor, 1); p.inputs["Roughness"].default_value = rug; p.inputs["Metallic"].default_value = metal
    if emite: p.inputs["Emission Color"].default_value = (*cor, 1); p.inputs["Emission Strength"].default_value = emite
    if tex:
        for arq, entra, esp in (("cor", "Base Color", "sRGB"), ("rug", "Roughness", "Non-Color"), ("nor", "Normal", "Non-Color")):
            if not os.path.exists(f"{PH}/{tex}/{arq}.jpg"): continue
            t = n.new("ShaderNodeTexImage"); t.image = bpy.data.images.load(f"{PH}/{tex}/{arq}.jpg"); t.image.colorspace_settings.name = esp
            if arq == "nor":
                q = n.new("ShaderNodeNormalMap"); l.new(t.outputs[0], q.inputs["Color"]); l.new(q.outputs[0], p.inputs["Normal"])
            else: l.new(t.outputs[0], p.inputs[entra])
    mats[nome] = m; return m
NOGUEIRA = lambda: mat("nogueira", tex=escurecer("black_walnut_veneer_02", (.52, .43, .36)))
LATAO = lambda: mat("latao", (.78, .52, .22), .28, 1)
PRETO = lambda: mat("preto", (.018, .018, .02), .45)
CREME = lambda: mat("creme", (.80, .72, .58), .75)
BASE = lambda: mat("base", (.030, .022, .017), .4)
GESSO = lambda: mat("gesso", (.78, .75, .70), .7)

# ---------- geometria ----------
def novo(nome, bm, m, uv=1.0, liso=False, chanfro=0):
    me = bpy.data.meshes.new(nome); bm.normal_update(); bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new(nome, me); cena.collection.objects.link(o); me.materials.append(m)
    if chanfro:
        b = o.modifiers.new("b", "BEVEL"); b.width = chanfro; b.segments = 2; b.limit_method = "ANGLE"
        aplicar(o); liso = False
    if liso:
        for p in me.polygons: p.use_smooth = True
    projetar(o, uv); return o
def aplicar(o):
    dg = bpy.context.evaluated_depsgraph_get(); me = bpy.data.meshes.new_from_object(o.evaluated_get(dg)); o.modifiers.clear(); o.data = me
def projetar(o, metros, veio=None):
    """UV por caixa, em metros do mundo: a textura repete a cada `metros`. `veio` é o eixo que o desenho da madeira segue."""
    me = o.data; uv = (me.uv_layers.get("UVMap") or me.uv_layers.new(name="UVMap")).data; M = o.matrix_world
    for p in me.polygons:
        a = max(range(3), key=lambda i: abs(p.normal[i]))
        for li in p.loop_indices:
            c = M @ me.vertices[me.loops[li].vertex_index].co
            e = [i for i in range(3) if i != a]
            if veio in e: e.sort(key=lambda i: i != veio)
            uv[li].uv = (c[e[0]] / metros, c[e[1]] / metros)
def caixa(nome, centro, tam, m, chanfro=0, uv=1.0, giro=0):
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1); bmesh.ops.scale(bm, vec=tam, verts=bm.verts)
    if giro: bmesh.ops.rotate(bm, cent=(0, 0, 0), matrix=Matrix.Rotation(giro, 3, "Z"), verts=bm.verts)
    bmesh.ops.translate(bm, vec=centro, verts=bm.verts); return novo(nome, bm, m, uv, chanfro=chanfro)
def torno(nome, perfil, m, seg=40, sx=1, sy=1, pos=(0, 0, 0), fecha=False):
    bm = bmesh.new(); aneis = []
    for r, z in perfil: aneis.append([bm.verts.new((pos[0] + r * sx * math.cos(2 * math.pi * i / seg), pos[1] + r * sy * math.sin(2 * math.pi * i / seg), pos[2] + z)) for i in range(seg)])
    pares = list(zip(aneis, aneis[1:])) + ([(aneis[-1], aneis[0])] if fecha else [])
    for a, b in pares:
        for i in range(seg): bm.faces.new((a[i], a[(i + 1) % seg], b[(i + 1) % seg], b[i]))
    if not fecha:
        for an, inv in ((aneis[0], True), (aneis[-1], False)):
            if an[0].co.xy != an[1].co.xy: bm.faces.new(list(reversed(an)) if inv else an)
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5)
    o = novo(nome, bm, m, liso=True)
    # quina viva onde o perfil dobra
    e = o.modifiers.new("e", "EDGE_SPLIT"); e.split_angle = math.radians(35); aplicar(o); return o
def juntar(nome, lista):
    bpy.ops.object.select_all(action="DESELECT")
    for o in lista: o.select_set(True)
    bpy.context.view_layer.objects.active = lista[0]; bpy.ops.object.join(); lista[0].name = nome; lista[0].data.name = nome; return lista[0]
def importar(nome, id_, pos, giro=0, escala=1, reduz=1):
    antes = set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=f"{PH}/{id_}/{id_}.gltf"); novos = [o for o in bpy.data.objects if o not in antes]
    ms = [o for o in novos if o.type == "MESH"]
    for o in ms: w = o.matrix_world.copy(); o.parent = None; o.matrix_world = w
    for o in novos:
        if o.type != "MESH": bpy.data.objects.remove(o)
    print(id_, [o.name for o in ms]); o = juntar(nome, ms)
    bpy.ops.object.select_all(action="DESELECT"); o.select_set(True); bpy.context.view_layer.objects.active = o
    o.matrix_world = Matrix.Translation(pos) @ Matrix.Rotation(giro, 4, "Z") @ Matrix.Scale(escala, 4) @ o.matrix_world
    if reduz < 1: d = o.modifiers.new("d", "DECIMATE"); d.ratio = reduz; aplicar(o)
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    while len(o.data.uv_layers) > 1: o.data.uv_layers.remove(o.data.uv_layers[-1])
    o.data.uv_layers[0].name = "UVMap"
    c = [Vector(v.co) for v in o.data.vertices]; print("  ", nome, [f"{min(v[i] for v in c):.2f}..{max(v[i] for v in c):.2f}" for i in range(3)]); return o

# ---------- a casca ----------
piso = caixa("piso", (0, (Y0 + Y1) / 2, -.05), (X1 - X0, Y1 - Y0, .1), mat("piso", tex="herringbone_parquet"), uv=1.6)
parede = mat("parede", (.80, .76, .70), .85)
paredes = juntar("paredes", [caixa("p", (X0 - .1, (Y0 + Y1) / 2, H / 2), (.2, Y1 - Y0, H), mat("parede escura", (.0685, .1144, .0953), .92)), caixa("p", (X1 + .1, (Y0 + Y1) / 2, H / 2), (.2, Y1 - Y0, H), parede), caixa("p", (0, Y0 - .1, H / 2), (X1 - X0, .2, H), parede)])
teto = caixa("teto", (0, (Y0 + Y1) / 2, H + .05), (X1 - X0, Y1 - Y0, .1), parede)
cx = lambda x, z, w, h: caixa("j", (x, Y1 + .04, z), (w, .1, h), PRETO(), .008)
janela = juntar("janela", [cx(x, H / 2, .07, H) for x in (-3.965, -1.33, 1.33, 3.965)] + [cx(0, .06, 8, .12), cx(0, H - .05, 8, .1)])
tapete = caixa("tapete", (.35, .35, .008), (3.9, 2.9, .016), mat("tapete", tex="poly_wool_herringbone"), .004, uv=.5)

# ---------- a mesa ----------
MX, MY, MZ = .45, 1.25, .76
mesa = juntar("mesa", [caixa("m", (MX, MY, MZ - .025), (2.7, 1.0, .05), NOGUEIRA(), .006, 1.1)] + [caixa("m", (MX + s * 1.22, MY, (MZ - .05) / 2), (.05, .86, MZ - .05), NOGUEIRA(), .005, 1.1) for s in (-1, 1)] + [caixa("m", (MX + .82, MY + .02, MZ - .14), (.72, .8, .18), NOGUEIRA(), .005, 1.1), caixa("m", (MX + .82, MY - .39, MZ - .14), (.16, .012, .014), LATAO(), .003)])
cadeira = importar("cadeira", "mid_century_lounge_chair", (1.32, -.30, .016), math.radians(214))
luminaria = importar("luminaria", "desk_lamp_arm_01", (MX + 1.08, MY + .44, MZ), math.radians(-38))
suculenta = importar("suculenta", "potted_plant_04", (MX - 1.12, MY + .28, MZ), 0)
bola = importar("bola", "dirty_football", (MX + .88, MY - .12, MZ), .6)
planta = importar("planta", "potted_plant_02", (3.15, 2.1, 0), .4, 2.1, .3)

def notebook():
    c = Vector((MX + .12, MY + .04, MZ)); alum = mat("aluminio", (.42, .43, .45), .32, 1)
    p = [caixa("n", c + Vector((0, 0, .009)), (.34, .235, .016), alum, .004), caixa("n", c + Vector((0, -.075, .0175)), (.12, .07, .001), mat("trackpad", (.3, .31, .33), .3, 1))]
    for lin in range(5):
        for col in range(13): p.append(caixa("n", c + Vector((-.144 + col * .024, .092 - lin * .024, .0185)), (.020, .020, .0025), PRETO()))
    ang = math.radians(14); base = c + Vector((0, .118, .016)); inc = Matrix.Translation(base) @ Matrix.Rotation(-ang, 4, "X")
    tampa = caixa("n", (0, 0, .115), (.34, .007, .228), alum, .003); tampa.data.transform(inc); p.append(tampa)
    bm = bmesh.new(); vs = [bm.verts.new(inc @ Vector(v)) for v in ((-.162, -.0042, .012), (.162, -.0042, .012), (.162, -.0042, .220), (-.162, -.0042, .220))]; bm.faces.new(vs)
    t = novo("tela", bm, mat("tela", (.05, .07, .10), .3))
    for li, uv in zip(range(4), ((0, 0), (1, 0), (1, 1), (0, 1))): t.data.uv_layers[0].data[li].uv = uv
    return juntar("notebook", p), t
note, tela = notebook()
def folha(z, giro, m, tam=(.235, .318, .0012)): return caixa("f", (MX - .52, MY - .10, MZ + z), tam, m, 0, giro=giro)
pasta = juntar("pasta", [folha(.002, .12, CREME(), (.25, .33, .003)), folha(.0048, .15, mat("papel", (.88, .87, .84), .8)), folha(.0062, .10, mats.get("papel") or mat("papel")), folha(.0092, .12, CREME(), (.25, .33, .003)), caixa("f", (MX - .52, MY - .10, MZ + .0115), (.10, .035, .0012), mat("etiqueta", (.55, .13, .07), .6), giro=.12)])
caneca = juntar("caneca", [torno("c", [(.036, 0), (.040, .004), (.040, .092), (.0365, .094), (.0365, .012), (0.001, .010)], mat("louca", (.72, .67, .58), .35), pos=(MX - .16, MY + .30, MZ))])

# ---------- a estante dos projetos, com a linha de luz em cima ----------
# as medidas moram no parede.json, que a página também lê; a posição muda no celular
PAREDE = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "parede.json")))
W, A0, AH, AD, AE = (PAREDE["estante"][k] for k in ("W", "A", "H", "D", "E"))
CENTRO, FUNDO = PAREDE["pc"]["centro"], X0 + .015
PASSO = (W - AE) / 4
COLUNA = lambda i, c=CENTRO: c - W / 2 + AE / 2 + PASSO * (i + .5)
def armario():
    p, x = [], FUNDO + AD / 2
    def tabua(centro, tam, veio): o = caixa("a", centro, tam, NOGUEIRA(), .0025, 1.1); projetar(o, 1.1, veio); p.append(o)
    for z in (A0, A0 + AH): tabua((x, CENTRO, z + AE / 2), (AD, W, AE), 1)
    for i in range(5): tabua((x - .002, CENTRO - W / 2 + AE / 2 + PASSO * i, A0 + AH / 2 + AE / 2), (AD - .004, AE, AH - AE), 2)
    p.append(caixa("a", (FUNDO + .006, CENTRO, A0 + AH / 2 + AE / 2), (.012, W - AE, AH - AE), mat("fundo", (.40, .27, .16), .7)))
    for s in (-1, 1): p.append(caixa("a", (x, CENTRO + s * (W / 2 - .3), A0 / 2), (AD - .14, .05, A0), BASE(), .003))
    return juntar("armario", p)
estante_projetos = armario()
def fitas(onde):
    """As fitas acesas: uma em cada nicho e a linha dos crachás. Só iluminam; quem desenha as fitas é a página."""
    c = PAREDE[onde]["centro"]; p = []; m = mat("fita", (1, .66, .36), emite=95); ml = mat("linha", (1, .66, .36), emite=48)
    for i in range(4): p.append(caixa("f", (FUNDO + .05, COLUNA(i, c), A0 + AH - .006), (.014, PASSO - AE - .04, .007), m))
    a, b, d = PAREDE[onde]["lugares"].values(); m1, m2 = (a[0] + b[0]) / 2, (b[0] + d[0]) / 2
    pts = [(a[0] - .75, a[1]), (m1, a[1]), (m1, b[1]), (m2, b[1]), (m2, d[1]), (d[0] + .8, d[1])]
    for (ya, za), (yb, zb) in zip(pts, pts[1:]): p.append(caixa("f", (X0 + .06, (ya + yb) / 2, (za + zb) / 2), (.014, abs(yb - ya) + .014, abs(zb - za) + .014), ml))
    return juntar("fitas", p)
acesas = fitas("pc")
AX, AZ = FUNDO + AD / 2 + .01, 0
def mini_estadio(y):
    s = .25; pos = (AX, y, AZ); pec = [torno("e", [(1.18, 0), (1.18, .05), (.001, .05)], BASE(), 64, s * .80, s, pos)]
    fora = [(1.02, .05), (1.06, .22), (1.10, .37), (1.02, .39)]; dentro = []
    for i in range(9): r = 1.0 - i * .052; z = .355 - i * .032; dentro += [(r, z), (r - .026, z)]
    pec.append(torno("e", [(a, b * s / .2 * .2) for a, b in fora + dentro + [(.52, .06)]], GESSO(), 72, s * .80, s, pos))
    pec.append(caixa("e", (AX, y, AZ + .053), (.52 * s * .80 * 1.25, .52 * s * 1.35, .004), mat("grama", (.10, .32, .09), .8)))
    for k in range(28):
        a = 2 * math.pi * k / 28; pec.append(caixa("e", (AX + 1.08 * s * .8 * math.cos(a), y + 1.08 * s * math.sin(a), AZ + .055), (.005, .005, .085), LATAO()))
    return juntar("estadio", pec)
def mini_terminal(y):
    pec = [caixa("k", (AX, y, AZ + .006), (.30, .46, .012), BASE(), .003)]; bm = bmesh.new(); N = 28
    onda = lambda t: .115 + .028 * math.sin(t * math.pi * 3)
    for dz in (0, .008):
        for i in range(N + 1):
            t = i / N
            for sx in (-1, 1): bm.verts.new((AX + sx * .115, y - .20 + .40 * t, AZ + onda(t) + dz))
    bm.verts.ensure_lookup_table(); v = bm.verts; o2 = (N + 1) * 2
    for i in range(N):
        a = i * 2; bm.faces.new((v[a], v[a + 2], v[a + 3], v[a + 1])); bm.faces.new((v[o2 + a], v[o2 + a + 1], v[o2 + a + 3], v[o2 + a + 2]))
        for q in (0, 1): bm.faces.new((v[a + q], v[a + 2 + q], v[o2 + a + 2 + q], v[o2 + a + q]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces); pec.append(novo("k", bm, GESSO(), liso=False))
    for i in range(6):
        t = (i + .5) / 6
        for sx in (-1, 1): h = onda(t); pec.append(caixa("k", (AX + sx * .095, y - .20 + .40 * t, AZ + h / 2), (.007, .007, h), LATAO()))
    for i in range(3): pec.append(caixa("k", (AX + .03, y - .13 + i * .13, AZ + .033), (.034, .095, .036), mat("onibus", (.62, .20, .08), .4), .005))
    return juntar("terminal", pec)
AZ = A0 + AH + AE; estadio = mini_estadio(COLUNA(0))  # em cima
AZ = A0 + AE; terminal = mini_terminal(COLUNA(2))  # dentro do nicho

# ---------- a estante de livros ----------
def estante():
    t = []; livros = []; cores = [(.42, .09, .05), (.07, .13, .22), (.75, .68, .55), (.10, .20, .13), (.62, .36, .10), (.05, .05, .06), (.55, .52, .48)]
    for i, z in enumerate((.95, 1.45, 1.95, 2.45)):
        t.append(caixa("s", (X1 - .15, -.4, z), (.28, 3.2, .035), NOGUEIRA(), .003, 1.1)); y = -1.95 + (i % 2) * .3
        while y < 1.1 - (i % 3) * .35:
            e, h = random.uniform(.018, .045), random.uniform(.19, .29); k = random.randrange(7)
            livros.append(caixa("l", (X1 - .15, y + e / 2, z + .0175 + h / 2), (random.uniform(.14, .19), e - .001, h), mat(f"livro{k}", cores[k], .7), .002)); y += e
            if random.random() < .04: y += .10
    return juntar("estante", t), juntar("livros", livros)
prat, livros = estante()

# ---------- a luz de cada visita ----------
def plano_vista():
    bm = bmesh.new(); L, Y, ZC = 34, 15, 1.9; h = L * 9 / 16 / 2
    bm.faces.new([bm.verts.new(v) for v in ((-L / 2, Y, ZC - h), (L / 2, Y, ZC - h), (L / 2, Y, ZC + h), (-L / 2, Y, ZC + h))]); m = bpy.data.materials.new("vista"); m.use_nodes = True
    o = novo("vista", bm, m)
    for li, uv in zip(range(4), ((0, 0), (1, 0), (1, 1), (0, 1))): o.data.uv_layers[0].data[li].uv = uv
    n = m.node_tree.nodes; n.clear(); s = n.new("ShaderNodeOutputMaterial"); e = n.new("ShaderNodeEmission"); t = n.new("ShaderNodeTexImage")
    m.node_tree.links.new(t.outputs[0], e.inputs[0]); m.node_tree.links.new(e.outputs[0], s.inputs[0]); return o, e, t
vista, vEmi, vTex = plano_vista(); vista.visible_shadow = False
def luz(nome, tipo, pos, cor, forca, **k):
    d = bpy.data.lights.new(nome, tipo); o = bpy.data.objects.new(nome, d); cena.collection.objects.link(o); o.location = pos; d.color = cor; d.energy = forca
    mira = k.pop("mira", None)
    for a, b in k.items(): setattr(d, a, b)
    if mira is not None: o.rotation_euler = (Vector(mira) - Vector(pos)).to_track_quat("-Z", "Y").to_euler()
    return o
mundo = bpy.data.worlds.new("m"); cena.world = mundo; mundo.use_nodes = True; fundo = mundo.node_tree.nodes["Background"]
lv = [Vector(v.co) for v in luminaria.data.vertices]; zmax = max(v.z for v in lv)
CABECA = os.environ.get("CABECA"); CABECA = Vector([float(v) for v in CABECA.split(",")]) if CABECA else Vector((1.36, 1.46, 1.40))
LUZES = {
    "dia": [luz("sol", "SUN", (6, 9, 6), (1, .82, .60), 4.2, angle=.012, mira=(1.2, 0, .1)), luz("ceu", "AREA", (0, Y1 + .25, 1.7), (.80, .90, 1), 120, shape="RECTANGLE", size=7.8, size_y=3.1, mira=(0, 0, 1.4))],
    "noite": [luz("lamp", "SPOT", CABECA, (1, .62, .30), 230, spot_size=math.radians(130), spot_blend=.6, shadow_soft_size=.03, mira=CABECA + Vector((-.45, -.15, -1))), luz("cidade", "AREA", (0, Y1 + .25, 1.7), (.30, .45, .95), 60, shape="RECTANGLE", size=7.8, size_y=3.1, mira=(0, 0, 1.2)), luz("tela_l", "AREA", (MX + .12, MY + .12, MZ + .13), (.55, .75, 1), 5, size=.28, mira=(MX + .12, MY - 1, MZ + .3)), luz("arandela", "SPOT", (X1 - .7, -.4, H - .1), (1, .60, .30), 260, spot_size=math.radians(100), spot_blend=1, shadow_soft_size=.1, mira=(X1 - .1, -.4, 1.2))],
    "jogo": [luz("refletor", "SPOT", (-7, 13, 9), (.86, .95, 1), 26000, spot_size=math.radians(50), spot_blend=.4, shadow_soft_size=.25, mira=(.6, 0, .6)), luz("gramado", "AREA", (0, Y1 + .25, 1.0), (.50, 1, .62), 34, shape="RECTANGLE", size=7.8, size_y=1.8, mira=(0, 0, 2.6))],
}
def estado(nome):
    print("ESTADO", nome, "cabeca", CABECA, [tuple(round(c, 2) for c in v) for v in sorted(lv, key=lambda v: v.x)[:3]])
    for k, ls in LUZES.items():
        for o in ls: o.hide_render = k != nome
    for o in LUZES[nome]: o.visible_camera = False; o.visible_glossy = o.data.type != "AREA"
    img = f"{A}/vista-{dict(dia='dia', noite='noite', jogo='estadio')[nome]}.png"; vTex.image = bpy.data.images.load(img, check_existing=True); vEmi.inputs[1].default_value = dict(dia=1.25, noite=1.0, jogo=1.5)[nome]
    fundo.inputs[0].default_value = (.6, .75, 1, 1); fundo.inputs[1].default_value = dict(dia=.25, noite=.01, jogo=.01)[nome]

cena.render.engine = "CYCLES"; cena.cycles.use_denoising = True; cena.cycles.max_bounces = 8
try:
    if os.environ.get("CPU"): raise RuntimeError("pedido sem placa")
    pr = bpy.context.preferences.addons["cycles"].preferences; pr.compute_device_type = "OPTIX"; pr.get_devices()
    for d in pr.devices: d.use = True
    cena.cycles.device = "GPU"
except Exception as e: print("sem placa", e)
cena.view_settings.view_transform = "AgX"

if "--previa" in ARGS:
    cam = bpy.data.objects.new("cam", bpy.data.cameras.new("cam")); cena.collection.objects.link(cam); cena.camera = cam
    q = 1 if "--rapido" not in ARGS else .6; cena.render.resolution_x, cena.render.resolution_y = int(960 * q), int(540 * q); cena.cycles.samples = int(48 * q)
    VISTAS = {"dia": [((-1.15, -3.5, 1.55), (.55, 1.6, 1.12), 27)], "noite": [((-1.15, -3.5, 1.55), (.55, 1.6, 1.12), 27)], "jogo": [((-1.15, -3.5, 1.55), (.55, 1.6, 1.12), 27)]}
    VISTAS["noite"] += [((-.25, .1, 1.52), (-3.75, .1, .5), 24), ((-.6, -.6, 1.75), (.8, 1.4, .85), 28)]; VISTAS["dia"] += [((-.25, .1, 1.52), (-3.75, .1, .5), 24), ((1.6, .1, 1.7), (-4, .1, 1.35), 27)]
    so = os.environ.get("SO"); qual = os.environ.get("VISTA")
    for e, vs in VISTAS.items():
        if so and e not in so.split(","): continue
        estado(e)
        for i, (p, m, f) in enumerate(vs):
            if qual and str(i) not in qual: continue
            cam.location = p; cam.rotation_euler = (Vector(m) - Vector(p)).to_track_quat("-Z", "Y").to_euler(); cam.data.lens = f; cena.render.filepath = f"{SAI}/previa-{e}-{i}.png"; bpy.ops.render.render(write_still=True)

if "--gravar" in ARGS:
    GRUPOS = {"casca": ([piso, paredes, teto, janela, tapete], 2048), "moveis": ([mesa, cadeira, prat, livros, planta], 2048), "armario": ([estante_projetos], 1024), "objetos": ([luminaria, suculenta, bola, note, pasta, caneca, estadio, terminal], 2048)}
    if "--rapido" in ARGS: GRUPOS = {k: (a, 512) for k, (a, _) in GRUPOS.items()}
    cena.cycles.samples = 64 if "--rapido" in ARGS else 160
    for g, (objs, _) in GRUPOS.items():
        bpy.ops.object.select_all(action="DESELECT")
        for o in objs:
            o.select_set(True); u = o.data.uv_layers.new(name="luz"); o.data.uv_layers.active = u; o.data.uv_layers["UVMap"].active_render = True
        bpy.context.view_layer.objects.active = objs[0]; bpy.ops.object.mode_set(mode="EDIT"); bpy.ops.mesh.select_all(action="SELECT")
        bpy.ops.uv.smart_project(angle_limit=math.radians(66), island_margin=.0, area_weight=0); bpy.ops.uv.select_all(action="SELECT"); bpy.ops.uv.average_islands_scale(); bpy.ops.uv.pack_islands(margin=.0025 if g == "casca" else .0012, rotate=True); bpy.ops.object.mode_set(mode="OBJECT")
    # metal não tem luz difusa e sairia preto: na gravação todo material vira fosco, e volta ao normal antes de exportar
    metais = []
    for m in bpy.data.materials:
        p = m.node_tree.nodes.get("Principled BSDF") if m.use_nodes else None
        p = p or next((n for n in (m.node_tree.nodes if m.use_nodes else []) if n.type == "BSDF_PRINCIPLED"), None)
        if p: e = p.inputs["Metallic"]; li = e.links[0].from_socket if e.links else None; metais.append((m, p, e.default_value, li))
    def fosco(liga):
        for m, p, v, li in metais:
            e = p.inputs["Metallic"]
            if liga:
                for l in list(e.links): m.node_tree.links.remove(l)
                e.default_value = 0
            else:
                e.default_value = v
                if li: m.node_tree.links.new(li, e)
    cena.render.bake.use_pass_color = False; cena.render.bake.use_pass_direct = cena.render.bake.use_pass_indirect = True; cena.render.bake.margin = 6
    def gravar(e, g, fim=""):
        objs, tam = GRUPOS[g]; t0 = time.time(); im = bpy.data.images.new(f"{e}-{g}{fim}", tam, tam, float_buffer=True, alpha=False)
        bpy.ops.object.select_all(action="DESELECT")
        for o in objs:
            o.select_set(True)
            for s in o.material_slots:
                n = s.material.node_tree.nodes; q = n.get("alvo") or n.new("ShaderNodeTexImage"); q.name = "alvo"; q.image = im; n.active = q
        bpy.context.view_layer.objects.active = objs[0]; bpy.ops.object.bake(type="DIFFUSE")
        px = np.empty(tam * tam * 4, np.float32); im.pixels.foreach_get(px); np.save(f"{SAI}/luz-{e}-{g}{fim}.npy", px.reshape(tam, tam, 4)[::-1, :, :3].astype(np.float16)); print("LUZ", e, g + fim, f"{time.time() - t0:.0f}s", "p99", np.percentile(px, 99), flush=True); bpy.data.images.remove(im)
    # no celular a estante e os crachás ficam em outro lugar da parede: só a casca e a estante mudam de luz
    da_estante = [estante_projetos, estadio, terminal]
    def mudar(onde):
        global acesas
        for o in da_estante: o.location.y = PAREDE[onde]["centro"] - CENTRO
        bpy.data.objects.remove(acesas); acesas = fitas(onde)
    for e in LUZES:
        estado(e); fosco(True)
        for g in GRUPOS: gravar(e, g)
        mudar("cel")
        for g in ("casca", "armario"): gravar(e, g, "-cel")
        mudar("pc")
        fosco(False)
        # o reflexo: foto de 360 graus do meio da sala
        c = bpy.data.cameras.new("pano"); c.type = "PANO"; c.panorama_type = "EQUIRECTANGULAR"; co = bpy.data.objects.new("pano", c); cena.collection.objects.link(co); co.location = (0, -.6, 1.5); co.rotation_euler = (math.radians(90), 0, math.radians(-90)); cena.camera = co
        cena.render.resolution_x, cena.render.resolution_y = 1024, 512; s0 = cena.cycles.samples; cena.cycles.samples = 128; cena.render.image_settings.file_format = "HDR"; cena.render.filepath = f"{SAI}/reflexo-{e}.hdr"; bpy.ops.render.render(write_still=True); cena.cycles.samples = s0
    for objs, _ in GRUPOS.values():
        for o in objs:
            for s in o.material_slots:
                q = s.material.node_tree.nodes.get("alvo")
                if q: s.material.node_tree.nodes.remove(q)
    for g, (objs, _) in GRUPOS.items():
        for o in objs: o["grupo"] = g
    bpy.ops.object.select_all(action="DESELECT")
    for objs, _ in GRUPOS.values():
        for o in objs: o.select_set(True)
    tela.select_set(True)
    bpy.ops.export_scene.gltf(filepath=f"{SAI}/estudio.glb", use_selection=True, export_extras=True, export_yup=True, export_image_format="JPEG", export_jpeg_quality=82, export_tangents=False, export_apply=False, export_draco_mesh_compression_enable=True, export_draco_mesh_compression_level=6, export_draco_position_quantization=15, export_draco_texcoord_quantization=14)
    print("GLB", os.path.getsize(f"{SAI}/estudio.glb") / 1e6, "MB")
