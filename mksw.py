#!/usr/bin/env python3
# sw.js жасайды: интернетсіз ашылу үшін сақталатын файлдар тізімі мен нұсқа белгісі.
# Ойын файлдары өзгерген сайын, жариялаудан бұрын іске қос:  python3 mksw.py
import hashlib, json, pathlib, re
root = pathlib.Path(__file__).parent
files = ['index.html', 'style.css', 'manifest.webmanifest'] + sorted(str(p.relative_to(root)) for d in ('js', 'lib', 'img') for p in (root / d).iterdir() if p.is_file())
h = hashlib.sha256()
for f in files: h.update(f.encode()); h.update((root / f).read_bytes())
fonts = re.search(r'href="(https://fonts\.googleapis\.com/css2[^"]+)"', (root / 'index.html').read_text()).group(1).replace('&amp;', '&')
src = (root / 'sw.src.js').read_text().replace('__V__', 'qoishy-' + h.hexdigest()[:12]).replace('__FILES__', json.dumps(['./'] + files)).replace('__FONTS__', json.dumps(fonts))
(root / 'sw.js').write_text(src)
print(len(files), 'files', h.hexdigest()[:12])
