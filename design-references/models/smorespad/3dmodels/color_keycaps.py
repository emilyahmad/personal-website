import json,struct,sys
src,dst=sys.argv[1:3]
COLOR=[0.80,0.76,0.66,1.0]   # warm white ABS (linear RGB)
d=open(src,'rb').read()
jl,_=struct.unpack('<I4s',d[12:20]); g=json.loads(d[20:20+jl]); rest=d[20+jl:]
mine=set(); other=set()
for m in g['meshes']:
    ids={p['material'] for p in m['primitives'] if 'material' in p}
    (mine if m.get('name') in ('SOLID','MX Mount v1') else other).update(ids)
assert not (mine&other), 'keycap material shared with other parts'
for i in mine:
    pb=g['materials'][i].setdefault('pbrMetallicRoughness',{}); pb['baseColorFactor']=COLOR; pb['metallicFactor']=0.0; pb['roughnessFactor']=0.5
out=json.dumps(g,separators=(',',':')).encode(); out+=b' '*(-len(out)%4)
open(dst,'wb').write(struct.pack('<4sII',b'glTF',2,12+8+len(out)+len(rest))+struct.pack('<I4s',len(out),b'JSON')+out+rest)
print('colored',len(mine))
