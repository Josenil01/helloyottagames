"""Blender side of prepare-word-svg.py: one session, unmodified 3DSVG worker per model.

Same caching rule as prepare-game-svg-blender.py (signature of the converter and
of every source file). Assemblies are stacked like the approved castle.
"""
import bpy, json, runpy, sys, hashlib
from pathlib import Path
from mathutils import Vector
ROOT = Path(__file__).resolve().parents[1]
TOOL = ROOT / 'tools/3DSVG'
cache = TOOL / '.cache/word-svg'
jobs = json.loads((cache / 'jobs.json').read_text(encoding='utf-8'))
converter = (TOOL / 'convert_model.py').read_bytes()


def convert(source, target, root):
    sys.argv = ['blender', '--', str(source), str(target), '--root', str(root)]
    runpy.run_path(str(TOOL / 'convert_model.py'), run_name='__main__')


def assemble(key, item):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    height = 0
    for name in item['assembly']:
        folder = TOOL / 'Repository/Kenney' / item['pack'] / name
        bpy.ops.import_scene.gltf(filepath=str(folder / 'GLB format' / (name + '.glb')))
        objects = list(bpy.context.selected_objects)
        for image in bpy.data.images:
            if image.type == 'IMAGE' and not image.size[0] and image.filepath:
                matches = list((folder / 'Textures').rglob(Path(image.filepath).name))
                if matches:
                    image.filepath = str(matches[0]); image.reload()
        corners = [o.matrix_world @ Vector(c) for o in objects if o.type == 'MESH' for c in o.bound_box]
        low = min(c.z for c in corners); high = max(c.z for c in corners)
        for o in objects:
            if o.parent not in objects:
                o.location.z += height - low
        height += high - low
    source = cache / (key + '-assembled.glb')
    bpy.ops.export_scene.gltf(filepath=str(source), export_format='GLB')
    return source, cache


for i, (key, item) in enumerate(jobs.items()):
    target = cache / (key + '.json')
    digest = hashlib.sha256(converter)
    folders = ([TOOL / 'Repository/Kenney' / item['pack'] / n for n in item['assembly']] if item['assembly']
               else [ROOT / item['folder']])
    for folder in folders:
        for file in sorted(folder.rglob('*')):
            if file.is_file():
                digest.update(file.relative_to(folder.parent).as_posix().encode()); digest.update(file.read_bytes())
    signature = digest.hexdigest()
    if not target.exists() or json.loads(target.read_text(encoding='utf-8')).get('buildSignature') != signature:
        if item['assembly']:
            source, root = assemble(key, item)
        else:
            source = ROOT / item['source']; root = folders[0]
        convert(source, target, root)
    packet = json.loads(target.read_text(encoding='utf-8'))
    assert packet['triangles'] and not any('não encontrada' in w for w in packet['warnings']), (key, packet['warnings'])
    packet['buildSignature'] = signature
    target.write_text(json.dumps(packet, separators=(',', ':')), encoding='utf-8')
    print('MESH', i + 1, '/', len(jobs), key, packet['triangles'], flush=True)
