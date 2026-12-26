import json,glob,subprocess,os,re,sys
from concurrent.futures import ThreadPoolExecutor
K=[('Single adult','baa'),('Single horse neigh','neigh'),('Horse snort','snort'),('One single horse','hoof'),('One single footstep of a leather','step'),('One single footstep of a boot','snow'),('Lone wolf','howl'),('Wolf growl','growl'),('Wolf lung','bite'),('Canine','yelp'),('Golden','yip'),('Single hunting','rifle'),('Single shotgun','shotgun'),('Bolt','rl_rifle'),('Double barrel','rl_shotgun'),('Taking','draw'),('Leather bull','whip'),('Large shep','bark'),('Brown','roar'),('Thunder','thunder'),('Owl','owl'),('Shepherd wh','whistle'),('Leather bag','bag'),('Large old','paper'),('Torch','fire'),('Signal','flare'),('Bullet','hit'),('Small brass','bell'),('Picking','pick'),('Soft wooden','ui'),('Night steppe','l_night'),('Cold mou','l_wind'),('Campfire','l_fire'),('Small mountain','l_river'),('Solo Kaz','l_calm'),('Tense','l_chase'),('Short warm','win'),('Short sad','lose')]
g={}
for f in glob.glob('/tmp/claude-tool-results/*/*.txt'):
    try:d=json.load(open(f))
    except Exception:continue
    fb={l['generation_id']:l['fallback_download_url'] for l in d.get('generation_links',[])}
    for x in d.get('generations',[]):
        if x['id'] in fb: g[x['id']]=(x['prompt'],fb[x['id']])
by={}
for i,(p,u) in sorted(g.items()):
    n=[k for s,k in K if p.startswith(s)][0]; by.setdefault(n,[]).append(u)
jobs=[(f'/home/user/snd/raw/{n}{j}.mp3',u) for n,us in by.items() for j,u in enumerate(us)]
def dl(a):
    if not os.path.exists(a[0]): subprocess.run(['curl','-sSf','-m','40','-o',a[0],a[1]])
with ThreadPoolExecutor(8) as e: list(e.map(dl,jobs))
print({n:len(u) for n,u in by.items()},len(K)-len(by)); print(len(glob.glob('/home/user/snd/raw/*.mp3')))
