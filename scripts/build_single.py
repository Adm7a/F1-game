#!/usr/bin/env python3
"""Inline css/styles.css and js/main.js back into index.html.

Produces dist/grand-prix-3d.single-file.html, the format the game originally
had when it was created inside Claude.ai (one self-contained HTML file).

  python3 scripts/build_single.py           build dist/grand-prix-3d.single-file.html
  python3 scripts/build_single.py --check   also compare with legacy/grand-prix-3d.single-file.html
"""
import os, sys
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
rd = lambda p: open(os.path.join(root, p), encoding='utf-8', newline='').read()
html = rd('index.html')
out = html.replace('<link rel="stylesheet" href="css/styles.css">', '<style>\n' + rd('css/styles.css') + '</style>')
out = out.replace('<script src="js/main.js"></script>', '<script>\n' + rd('js/main.js') + '</script>')
os.makedirs(os.path.join(root, 'dist'), exist_ok=True)
dst = os.path.join(root, 'dist', 'grand-prix-3d.single-file.html')
open(dst, 'w', encoding='utf-8', newline='').write(out)
print('wrote', os.path.relpath(dst, root), len(out), 'bytes')
if '--check' in sys.argv:
    ok = out == rd('legacy/grand-prix-3d.single-file.html')
    print('identical to legacy original:', ok)
    sys.exit(0 if ok else 1)
