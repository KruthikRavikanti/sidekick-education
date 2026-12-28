#!/bin/bash
# tools/m8/take.sh : bring in what the builders saved, check every game that is new since the last time, rebuild the gallery
cd "$(dirname "$0")/../.."; git fetch -q origin math-k8-work && git rebase -q FETCH_HEAD; touch tools/m8/out/seen.txt
python3 - > /tmp/new.txt <<'PY'
import json,os,re,hashlib
seen=dict(l.split() for l in open('tools/m8/out/seen.txt') if l.strip()); S='backend/games/kit/shells/'; G='data/games/shells/'
for g in sorted(os.listdir(G)):
    sh=json.load(open(G+g+'/meta.json'))['shell']; src=open(S+sh+'.js').read()
    if 'K.look(' not in src: continue
    h=hashlib.md5((src+open(G+g+'/game.js').read()).encode()).hexdigest()[:10]
    if seen.get(g)!=h: print(g,h)
PY
n=$(wc -l < /tmp/new.txt); echo "$n new or changed"; [ $n -gt 0 ] && { awk '{print $1}' /tmp/new.txt > /tmp/new-slugs; split -n l/2 /tmp/new-slugs /tmp/nw-; for f in /tmp/nw-aa /tmp/nw-ab; do [ -s $f ] && python3 tools/m8/check.py $(cat $f) ${1:---quick} > $f.out 2>&1 & done; wait; grep -hv "^OK\|clean. Pictures" /tmp/nw-*.out; python3 - <<'PY'
import re
bad=set(re.findall(r'^FIX\s+(\S+)',open('/tmp/nw-aa.out').read()+(open('/tmp/nw-ab.out').read() if __import__('os').path.exists('/tmp/nw-ab.out') else ''),re.M)); p='tools/m8/out/seen.txt'
s=dict(l.split() for l in open(p) if l.strip()); s.update((a,b) for a,b in (l.split() for l in open('/tmp/new.txt')) if a not in bad); open(p,'w').write('\n'.join(f'{a} {b}' for a,b in s.items())+'\n')
PY
}
cd tools/m8 && python3 preview.py np
