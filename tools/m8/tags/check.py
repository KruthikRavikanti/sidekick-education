import json,sys,re,os
V=json.load(open('/home/claude/kruthikravikanti/wt-m8/backend/games/kit/shells/vocab.json')); SP=json.load(open('/home/claude/tags/specs.json')); O='/home/claude/tags/out/'
names=[l.strip() for l in open(sys.argv[1]) if l.strip()]; bad=0
LIM={'actions':(1,4),'models':(1,4),'topics':(1,6),'numbers':(1,4),'places':(1,3),'moods':(1,2)}
used={}
for s in SP.values():
    for r in s.get('rounds',[]):
        for q in (r.get('alt') or [r]): used.setdefault(s['shell'],[]).append(q)
for n in names:
    e=[]; p=O+n+'.json'
    if not os.path.exists(p): print(n,'missing'); bad+=1; continue
    try: d=json.load(open(p))
    except Exception as x: print(n,'not JSON',x); bad+=1; continue
    for k,(a,b) in LIM.items():
        v=d.get(k) or []; 
        if not a<=len(v)<=b: e.append(f'{k}: {a} to {b}')
        e+=[f'{k}: unknown "{x}"' for x in v if x not in V[k]]
    if d.get('tone') not in V['tone']: e.append('tone')
    for k,m in (('oneLine',24),('shows',24),('bestFor',16),('notFor',18)):
        t=d.get(k) or ''; 
        if not t or len(t.split())>m: e.append(f'{k}: 1 to {m} words')
    if not 1<=len(d.get('heroes') or [])<=4: e.append('heroes')
    if not 2<=len(d.get('things') or [])<=8: e.append('things')
    if set((d.get('swap') or {}))!={'numbers','story','theme'}: e.append('swap')
    K=d.get('kinds') or {}
    if not K: e.append('kinds')
    for q,o in K.items():
        if not o.get('does') or not o.get('keys'): e.append(f'kinds.{q}: does, keys')
        for k in ('actions','models','topics','numbers'): e+=[f'kinds.{q}.{k}: unknown "{x}"' for x in o.get(k) or ['(empty)'] if x not in V[k]]
    if 'only' not in K:
        for r in used.get(n,[]):
            if not any(q in [v for v in r.values() if isinstance(v,str)] or q in r for q in K): e.append('no kind for the round '+json.dumps(r,ensure_ascii=False)[:90]); break
    t=json.dumps(d,ensure_ascii=False)
    if '\u2014' in t: e.append('em dash')
    m=re.search(r'\b(gap|gaps|wrong|incorrect|fail|failed|dumb|stupid)\b',t,re.I)
    if m: e.append('word: '+m[0])
    if e: bad+=1; print(n,'; '.join(e[:6]))
print(len(names)-bad,'of',len(names),'fine')
