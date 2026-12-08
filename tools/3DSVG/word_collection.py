"""Virtual catalog collection: the word-bank models (utils/words.js) exported to SVG.

Reads assets/image/SVG/words/manifest.json (scripts/export-word-svg.cjs) and adds
one catalog entry per word, pointing to the same source model (no copies). The
exported SVG is the thumbnail and the reviewed camera is the initial view.
Packs: "Hello Yotta · Palavras exatas" and "Hello Yotta · Palavras aproximadas".
"""
import hashlib
import json
import math
from pathlib import Path

TOOL = Path(__file__).resolve().parent
PROJECT = TOOL.parents[1]
SVG = PROJECT / 'assets/image/SVG'
CACHE = TOOL / '.cache/word-svg'
PACKS = {'exato': 'Hello Yotta · Palavras exatas', 'aproximado': 'Hello Yotta · Palavras aproximadas'}


def view_of(camera):
    """Camera vector [x, y, z] -> viewer angles (degrees), same convention as the exporter."""
    x, y, z = camera
    return [round(math.degrees(math.atan2(x, z)), 2), round(math.degrees(math.atan2(y, math.hypot(x, z))), 2)]


def word_entries():
    manifest_file = SVG / 'words/manifest.json'
    if not manifest_file.is_file():
        return {}
    manifest = json.loads(manifest_file.read_text(encoding='utf-8'))
    objects_file = SVG / 'manifest.json'
    objects = json.loads(objects_file.read_text(encoding='utf-8'))['assets'] if objects_file.is_file() else {}
    result = {}
    for word, item in manifest.get('words', {}).items():
        source = PROJECT / item['source'] if item.get('source') else None
        root = source.parent.parent if source else None
        assembled = CACHE / (Path(item['file']).stem + '-assembled.glb')
        if item.get('assembly') and assembled.is_file():
            source, root = assembled, CACHE  # multi-part model, as exported
        if not source or not source.is_file():
            continue
        camera = item.get('camera') or objects.get(item.get('model'), {}).get('camera')
        model = Path(item['file']).stem  # exported asset name, e.g. table, rocket, cat
        key = 'word-' + hashlib.sha256(word.encode('utf-8')).hexdigest()[:15]
        result[key] = {
            'id': key, 'name': word, 'pack': PACKS[item.get('match', 'exato')],
            'file': source, '_root': root, '_files': [source],
            # Searchable by model name and by abstract/approximate markers.
            'relativeFolder': model + (' · abstrata' if item.get('abstrato') else ''),
            'formats': [source.suffix[1:].lower()],
            # Same variant id rule as server.py (hash of the path relative to the model root).
            'variants': [{'id': hashlib.sha256(source.relative_to(root).as_posix().encode()).hexdigest()[:12], 'format': source.suffix[1:].lower(), 'name': source.name}],
            'previewFile': SVG / item['file'],
            'view': view_of(camera) if camera else None,
            'word': word, 'match': item.get('match'), 'svg': 'SVG/' + item['file'],
        }
    return result
