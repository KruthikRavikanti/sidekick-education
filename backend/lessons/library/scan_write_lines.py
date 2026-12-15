import json,glob,re,sys
LIM=int(sys.argv[1]) if len(sys.argv)>1 else 30
def walk(o,acc):
    if isinstance(o,dict):
        if o.get("op")=="put" and o.get("piece")=="write": acc.append(o)
        if o.get("op") in("line","set"): acc.append(o)
        for v in o.values(): walk(v,acc)
    elif isinstance(o,list):
        for v in o: walk(v,acc)
def chars(t):
    # rough: blanks [x] count ~2
    return len(re.sub(r'\[\w+\]','__',t))
bad={}
for f in sorted(glob.glob('backend/lessons/library/*/*.json')):
    d=json.load(open(f)); acc=[]; walk(d,acc)
    writes={}
    for o in acc:
        if o.get("op")=="put": writes[o["id"]]=o.get("size","big")
    hits=[]
    for o in acc:
        if o.get("op")=="put":
            if o.get("size","big")!="big": continue
            for t in o.get("lines",[]):
                if chars(t)>LIM: hits.append(("put",o["id"],t))
        elif o.get("op")=="line" and writes.get(o.get("id"))=="big":
            t=str(o.get("text",""))
            if chars(t)>LIM: hits.append(("line",o["id"],t))
        elif o.get("op")=="set" and writes.get(o.get("id"))=="big":
            for t in o.get("lines",[]):
                if chars(t)>LIM: hits.append(("set",o["id"],t))
    if hits: bad[f]=hits
print(len(bad),"lessons")
for f,h in bad.items():
    print(f.split('library/')[1], len(h), [x[2][:45] for x in h[:3]])
