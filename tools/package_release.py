"""Package the complete runnable sources and build, excluding secrets and personal data."""
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED
import hashlib

root = Path(__file__).resolve().parent.parent
out = root / 'release'
out.mkdir(exist_ok=True)
archive = out / 'EduLab-code-source-complet.zip'

folders = ['frontend', 'backend', 'dist', 'assets', 'tests', 'prototype',
           'TP_HTML_AUTONOMES', 'tools/offline-fonts']
files = []
for folder in folders:
    for p in (root / folder).rglob('*'):
        if not p.is_file() or '__pycache__' in p.parts or p.suffix in {'.pyc', '.blend1'}:
            continue
        if folder == 'tests' and p.suffix in {'.png', '.pdf'}:
            continue
        files.append(p)

root_files = [
    'README.md', 'VALIDATION.md', 'IMPLEMENTATION.md', 'package.json',
    'package-lock.json', 'vite.config.js', 'requirements.txt', '.env.example',
    '.gitignore', 'demarrer-edulab.cmd', 'SKILLyanecode-tp3d.md',
    'EDULAB_SPECIFICATION_V1_VALIDEE.md', 'EDULAB_CAHIER_DES_CHARGES_OFFICIEL.md',
    'tools/catalogue.cjs', 'tools/create_blender_assets.py',
    'tools/export-standalone-tps.cjs', 'tools/package_release.py',
    'tools/set_password.py',
]
files.extend(root / name for name in root_files)
files = sorted(set(files))
missing = [str(p) for p in files if not p.is_file()]
if missing:
    raise FileNotFoundError('Missing release files: ' + ', '.join(missing))

notes = (
    'EduLab — code source et application complète\n\n'
    'Contenu : frontend React, backend FastAPI, version compilée dist/, '
    '14 TP HTML autonomes, ressources 3D, prototype, tests et documentation.\n'
    'Démarrage : installer Python et Node.js, ouvrir PowerShell dans ce dossier, '
    'puis suivre README.md. Si les dépendances sont déjà installées, lancer '
    'demarrer-edulab.cmd.\n'
    'Les dépendances node_modules/, le runtime Blender téléchargé, les caches, '
    'les captures de test et les fichiers temporaires sont exclus.\n'
    'La base de données locale data/ et le fichier .env sont exclus pour protéger '
    'les comptes, séances et clés privées. Une nouvelle base de démonstration est '
    'créée automatiquement au premier lancement.\n'
)
with ZipFile(archive, 'w', ZIP_DEFLATED, compresslevel=9) as z:
    for p in files:
        z.write(p, 'EduLab/' + p.relative_to(root).as_posix())
    z.writestr('EduLab/LISEZ-MOI-ARCHIVE.txt', notes)
    z.writestr('EduLab/MANIFEST.sha256', '\n'.join(
        hashlib.sha256(p.read_bytes()).hexdigest() + '  ' + p.relative_to(root).as_posix()
        for p in files
    ) + '\n')

print(f'{len(files)} files packaged; {archive.stat().st_size:,} bytes; {archive}')
