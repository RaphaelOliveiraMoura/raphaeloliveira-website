"""Tira o grão da luz gravada pelo estudio.py: as fitas acesas são finas e deixam ruído. Usa o filtro do Blender, no processador.
Da raiz do repo: blender -b -P experimentos/2026-12-23-estudio/limpar-luz.py
Lê luz-*.npy e escreve limpa-*.npy, que é o que o montar.mjs usa."""
import bpy, glob, os, sys, numpy as np
SAI = os.path.abspath("assets/conceitos/estudio")
bpy.ops.wm.read_factory_settings(use_empty=True)
cena = bpy.context.scene; cena.use_nodes = True; cena.render.use_compositing = True
cena.camera = bpy.data.objects.new("c", bpy.data.cameras.new("c")); cena.collection.objects.link(cena.camera)
cena.view_settings.view_transform = "Raw"; cena.render.resolution_percentage = 100
a = cena.node_tree; a.nodes.clear()
entra, tira, sai = (a.nodes.new(f"CompositorNode{t}") for t in ("Image", "Denoise", "Composite"))
tira.use_hdr = True; a.links.new(entra.outputs[0], tira.inputs[0]); a.links.new(tira.outputs[0], sai.inputs[0])
f = cena.render.image_settings; f.file_format = "OPEN_EXR"; f.color_depth = "32"; f.color_mode = "RGB"
FILTRO = sys.argv[sys.argv.index("--") + 1] if "--" in sys.argv else ""
for de in sorted(glob.glob(f"{SAI}/luz-*{FILTRO}*.npy")):
    x = np.load(de).astype(np.float32); n = x.shape[0]
    im = bpy.data.images.new("e", n, n, float_buffer=True, alpha=False); im.colorspace_settings.name = "Non-Color"
    im.pixels.foreach_set(np.concatenate([x[::-1], np.ones((n, n, 1), np.float32)], 2).ravel()); im.update()
    entra.image = im; cena.render.resolution_x = cena.render.resolution_y = n; tmp = f"{SAI}/tmp-{os.getpid()}.exr"; cena.render.filepath = tmp
    bpy.ops.render.render(write_still=True)
    r = bpy.data.images.load(tmp); r.colorspace_settings.name = "Non-Color"; y = np.empty(n * n * 4, np.float32); r.pixels.foreach_get(y); y = y.reshape(n, n, 4)[::-1, :, :3]
    np.save(de.replace("/luz-", "/limpa-"), y.astype(np.float16)); os.remove(tmp); bpy.data.images.remove(r); bpy.data.images.remove(im)
    print("LIMPA", os.path.basename(de), "media", round(float(x.mean()), 4), round(float(y.mean()), 4), flush=True)
