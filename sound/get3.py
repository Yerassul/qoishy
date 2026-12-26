import json,glob,subprocess,os
K=[('Jackal squealing','squeal'),('Pack of golden','jchor'),('Loud leather','wool'),('Loud heavy','bump'),('Sheep tearing','chew'),('Calm adult','meh'),('Young lamb','lamb'),('Frightened','cry'),('Sheep grazing','chew'),('Leather whip tip','wool'),('Large dog whim','whine'),('Dog eating','eat'),('Two large','fight'),('Galloping horse','puff'),('Rider urging','spur'),('Woolly','bump'),('Purely instrumental traditional','menu'),('Purely instrumental Kazakh folk','road1'),('Purely instrumental Kazakh steppe','road2')]
g={}
for f in glob.glob('/tmp/claude-tool-results/*/*.txt'):
    try:d=json.load(open(f))
    except Exception:continue
    fb={l['generation_id']:l['fallback_download_url'] for l in d.get('generation_links',[])}
    for x in d.get('generations',[]):
        n=[k for s,k in K if x['prompt'].startswith(s)]
        if n and x['id'] in fb:g[x['id']]=(n[0],fb[x['id']])
by={}
for i,(n,u) in sorted(g.items()): by.setdefault(n,[]).append((i,u))
for n,l in by.items():
    for j,(i,u) in enumerate(l):
        o=f'raw3/{n}{j if n not in("menu","road1","road2") else ""}.mp3'
        if not os.path.exists(o): subprocess.run(['curl','-sSf','-m','40','-o',o,u])
print({n:len(l) for n,l in by.items()},[k for s,k in K if k not in by])
