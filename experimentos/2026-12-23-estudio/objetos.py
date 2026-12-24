"""Fotografa os três objetos da mesa que servem de menu das visitas (objeto-*.png).
Da raiz: blender -b -t 8 -P experimentos/2026-12-23-estudio/objetos.py"""
import bpy, os
from mathutils import Vector
SAI = os.path.abspath("assets/conceitos/estudio")
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=SAI + "/estudio.glb")
cena = bpy.context.scene; obj = {o.name: o for o in cena.objects if o.type == "MESH"}
# ---------- as fotos dos objetos ----------
cena.render.engine = "CYCLES"; cena.cycles.device = "CPU"; cena.cycles.samples = 48; cena.cycles.use_denoising = True
cena.render.film_transparent = True; cena.render.resolution_x = cena.render.resolution_y = 360; cena.view_settings.view_transform = "AgX"
w = bpy.data.worlds.new("w"); cena.world = w; w.use_nodes = True; w.node_tree.nodes["Background"].inputs[0].default_value = (.9, .93, 1, 1); w.node_tree.nodes["Background"].inputs[1].default_value = .55
cam = bpy.data.objects.new("cam", bpy.data.cameras.new("cam")); cena.collection.objects.link(cam); cena.camera = cam; cam.data.lens = 70
for foto, nomes, dire in (("trabalho", ["pasta"], (-.35, -.75, 1.0)), ("codigo", ["notebook", "tela"], (-.6, -1, .55)), ("futebol", ["bola"], (-.4, -1, .45))):
    for o in obj.values(): o.hide_render = o.name not in nomes
    ps = [obj[n].matrix_world @ v.co for n in nomes for v in obj[n].data.vertices]; mi = Vector([min(p[i] for p in ps) for i in range(3)]); ma = Vector([max(p[i] for p in ps) for i in range(3)]); c = (mi + ma) / 2; raio = (ma - mi).length / 2
    d = Vector(dire).normalized(); cam.location = c + d * raio * 4.3; cam.rotation_euler = (-d).to_track_quat("-Z", "Y").to_euler()
    l = bpy.data.lights.new("l", "AREA"); l.energy = 60 * raio * raio * 4; l.size = raio * 2; l.color = (1, .86, .7); lo = bpy.data.objects.new("l", l); cena.collection.objects.link(lo); lo.location = c + Vector((-1.2, -.6, 1.6)) * raio * 2; lo.rotation_euler = (c - lo.location).to_track_quat("-Z", "Y").to_euler()
    if "tela" in nomes:
        m = bpy.data.materials.new("acesa"); m.use_nodes = True; p = m.node_tree.nodes["Principled BSDF"]; p.inputs["Emission Color"].default_value = (.25, .5, 1, 1); p.inputs["Emission Strength"].default_value = 1.6; obj["tela"].data.materials.clear(); obj["tela"].data.materials.append(m)
    cena.render.filepath = f"{SAI}/objeto-{foto}.png"; bpy.ops.render.render(write_still=True); bpy.data.objects.remove(lo); print("FOTO", foto)
