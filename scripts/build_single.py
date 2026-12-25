#!/usr/bin/env python3
"""Build a self-contained single-file HTML version of the current game.

Inlines css/styles.css, vendor/three.min.js and js/main.js into index.html.
Produces dist/grand-prix-3d.single-file.html. The original backup in
legacy/grand-prix-3d.single-file.html is never modified.

  python3 scripts/build_single.py           build dist/grand-prix-3d.single-file.html
  python3 scripts/build_single.py --check   build and verify dist is fresh
"""
import os, sys
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
rd = lambda p: open(os.path.join(root, p), encoding='utf-8', newline='').read()
html = rd('index.html')
out = html.replace('<link rel="stylesheet" href="css/styles.css">', '<style>\n' + rd('css/styles.css') + '</style>')
out = out.replace('<script src="vendor/three.min.js"></script>', '<script>\n' + rd('vendor/three.min.js') + '</script>')
out = out.replace('<script src="js/main.js"></script>', '<script>\n' + rd('js/main.js') + '</script>')
os.makedirs(os.path.join(root, 'dist'), exist_ok=True)
dst = os.path.join(root, 'dist', 'grand-prix-3d.single-file.html')
open(dst, 'w', encoding='utf-8', newline='').write(out)
print('wrote', os.path.relpath(dst, root), len(out), 'bytes')
if '--check' in sys.argv:
    fresh = out == rd('dist/grand-prix-3d.single-file.html')
    print('dist matches current source:', fresh)
    sys.exit(0 if fresh else 1)
