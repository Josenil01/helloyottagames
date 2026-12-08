"""Prepare the word-bank meshes (utils/words.js) with the real 3DSVG converter.

Reads scripts/words-3d-map.json, selects every Kenney model referenced by the
status "exportar" and "aproximado" entries, and converts each one once in a
single Blender session. Output: tools/3DSVG/.cache/word-svg/<key>.json.
Separate from the 40-card batch (prepare-game-svg.py), which stays untouched.
Run from the project root: python scripts/prepare-word-svg.py
"""
import json, re, sys, subprocess
from pathlib import Path
ROOT = Path(__file__).resolve().parents[1]
TOOL = ROOT / 'tools/3DSVG'
sys.path.insert(0, str(TOOL))
import server

# Multi-part models stacked bottom to top, like the approved castle.
ASSEMBLIES = {'space-kit/rocket_baseA': ('rocket', ['rocket_baseA', 'rocket_fuelA', 'rocket_topA'])}


def key_for(model):
    return re.sub(r'(?<=[a-z0-9])([A-Z])', r'-\1', model).lower().replace('_', '-')


def main():
    blender = server.find_blender()
    assert blender, 'Blender não encontrado'
    mapping = json.loads((ROOT / 'scripts/words-3d-map.json').read_text(encoding='utf-8'))['words']
    out = TOOL / '.cache/word-svg'
    out.mkdir(parents=True, exist_ok=True)
    jobs = {}
    for entry in mapping:
        ref = entry.get('ref')
        if entry['s'] not in ('exportar', 'aproximado') or not ref or ref.startswith('svg:'):
            continue
        pack, model = ref.split('/', 1)
        key, assembly = ASSEMBLIES.get(ref, (key_for(model), None))
        job = jobs.get(key)
        if job:
            assert job['ref'] == ref, ('Chave repetida', key, job['ref'], ref)
            job['words'].append(entry['w'])
            continue
        if pack == 'hy':
            # Original Blockie models made by scripts/build-word-blockie.py.
            folder, pack_name = TOOL / 'Repository/HelloYotta/palavras' / model, 'hello-yotta-palavras'
        else:
            folder, pack_name = TOOL / 'Repository/Kenney' / ('kenney_' + pack) / model, 'kenney_' + pack
        # Rigged characters use the static OBJ (same choice as the Sphinx visitors).
        glb = folder / 'GLB format' / (model + '.glb')
        obj = folder / 'OBJ format' / (model + '.obj')
        source = obj if (pack.startswith('mini-characters') or not glb.is_file()) else glb
        assert source.is_file(), source
        jobs[key] = {'ref': ref, 'pack': pack_name, 'model': model, 'source': source.relative_to(ROOT).as_posix(),
                     'folder': folder.relative_to(ROOT).as_posix(), 'assembly': assembly, 'words': [entry['w']]}
    (out / 'jobs.json').write_text(json.dumps(jobs, ensure_ascii=False, indent=2), encoding='utf-8')
    print('JOBS', len(jobs), flush=True)
    subprocess.run([blender, '--background', '--factory-startup', '--disable-autoexec', '--python',
                    str(ROOT / 'scripts/prepare-word-svg-blender.py')], check=True)
    print('READY', len(jobs), flush=True)


if __name__ == '__main__':
    main()
