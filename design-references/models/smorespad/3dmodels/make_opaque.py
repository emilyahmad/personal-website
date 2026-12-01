import json,struct,sys
src,dst=sys.argv[1:3]
d=open(src,'rb').read()
jl,_=struct.unpack('<I4s',d[12:20]); g=json.loads(d[20:20+jl]); rest=d[20+jl:]
ids=set()
for m in g['meshes']:
    n=m.get('name') or ''
    if n.endswith('_soldermask') or n.endswith('_silkscreen'):
        for p in m['primitives']: ids.add(p['material'])
for i in ids:
    g['materials'][i].pop('alphaMode',None)
out=json.dumps(g,separators=(',',':')).encode(); out+=b' '*(-len(out)%4)
open(dst,'wb').write(struct.pack('<4sII',b'glTF',2,12+8+len(out)+len(rest))+struct.pack('<I4s',len(out),b'JSON')+out+rest)
print('opaque',len(ids))
