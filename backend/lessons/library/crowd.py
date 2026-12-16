import json,sys,glob
# Walk every op in order (including turn "then" branches as if taken) and report when 2+ pieces are on the board.
def ops_in(x):
    if isinstance(x,dict):
        if 'op' in x and x.get('op') in ('put','putaway','clear_board','clearall'): yield x
        for k,v in x.items():
            if k in ('options','reply'): continue
            yield from ops_in(v)
    elif isinstance(x,list):
        for v in x: yield from ops_in(v)
for f in sys.argv[1:]:
    d=json.load(open(f)); board=[]; hits=[]
    for part in d['parts']:
        for op in ops_in(part.get('steps',[])):
            if op['op']=='put':
                if op['id'] not in board: board.append(op['id'])
                if len(board)>1: hits.append((part['name'],list(board)))
            elif op['op']=='putaway' and op['id'] in board: board.remove(op['id'])
    if hits:
        seen=[];
        for h in hits:
            if h not in seen: seen.append(h)
        print(f, seen[:3])
