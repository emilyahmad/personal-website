#!/usr/bin/env python3
"""Generate VRML 3D models (KiCad units: 1 unit = 2.54 mm, written as mm/2.54).
Usage: make_models.py <outdir>
  smores_keycap.wrl  - toasted-marshmallow 1u keycap, origin at switch centre, z=0 = keycap bottom rim
  oled_091_128x32.wrl - 0.91" 128x32 I2C OLED module on its 4-pin header; origin = header pin 1,
                        module extends +X, pins go +Y (pin 2,3,4), z=0 = PCB top surface
"""
import sys, os
import numpy as np
U = 2.54

class Mesh:
    def __init__(s): s.v=[]; s.f=[]
    def add(s, verts, faces):
        o=len(s.v); s.v+=[tuple(p) for p in verts]; s.f+=[[i+o for i in f] for f in faces]

def box(m, x0,x1,y0,y1,z0,z1):
    V=[(x,y,z) for z in (z0,z1) for y in (y0,y1) for x in (x0,x1)]
    # index = x + 2*y + 4*z
    F=[[0,2,3,1],[4,5,7,6],[0,1,5,4],[2,6,7,3],[0,4,6,2],[1,3,7,5]]
    m.add(V,F)

def wrl_shape(m, rgb, spec=(0.3,0.3,0.3), shin=0.3, crease=0.9):
    pts=" ".join("%.5f %.5f %.5f,"%(x/U,y/U,z/U) for x,y,z in m.v)
    idx=" ".join(",".join(map(str,f))+",-1," for f in m.f)
    return f"""Shape {{
 appearance Appearance {{ material Material {{ diffuseColor {rgb[0]} {rgb[1]} {rgb[2]} specularColor {spec[0]} {spec[1]} {spec[2]} ambientIntensity 0.3 shininess {shin} }} }}
 geometry IndexedFaceSet {{ ccw TRUE creaseAngle {crease} solid FALSE coordIndex [ {idx} ] coord Coordinate {{ point [ {pts} ] }} }}
}}
"""

def write(path, shapes):
    with open(path,'w') as f:
        f.write("#VRML V2.0 utf8\n")
        for m,rgb,spec,shin in shapes: f.write(wrl_shape(m,rgb,spec,shin))

# ---------------- keycap ----------------
def keycap(path, half=8.9, height=9.0, n=5.0, M=72):
    # profile: (inset from full half-width, z) from bottom rim to apex
    prof=[(0.35,0),(0.0,0.7),(0.1,3),(0.25,6),(0.6,8.0),(1.4,9.3),(2.6,10.1),(4.0,10.4),(6.0,10.55),(8.0,10.65),(9.0,10.7)]
    k=height/10.7
    prof=[(i,z*k) for i,z in prof]
    th=np.linspace(0,2*np.pi,M,endpoint=False)
    c,s=np.cos(th),np.sin(th)
    ux=np.sign(c)*np.abs(c)**(2/n); uy=np.sign(s)*np.abs(s)**(2/n)
    rings=[]
    for inset,z in prof:
        h=max(half-inset,0.0)
        rings.append([(h*ux[j],h*uy[j],z) for j in range(M)])
    V=[p for r in rings for p in r]
    top=Mesh(); bot=Mesh()
    ZSPLIT=0.62*height   # cream body below, toasted top above
    faces=[]
    for r in range(len(rings)-1):
        for j in range(M):
            a=r*M+j; b=r*M+(j+1)%M; c2=(r+1)*M+(j+1)%M; d=(r+1)*M+j
            faces.append([a,b,c2,d])
    # top cap
    apex=len(V); V.append((0,0,prof[-1][1]))
    last=(len(rings)-1)*M
    for j in range(M): faces.append([last+j,last+(j+1)%M,apex])
    # bottom cap
    bc=len(V); V.append((0,0,0.0))
    for j in range(M): faces.append([(j+1)%M,j,bc])
    for f in faces:
        zc=np.mean([V[i][2] for i in f])
        (top if zc>ZSPLIT else bot).add([V[i] for i in f],[list(range(len(f)))]) if False else None
    # build meshes with shared vertex arrays (split by face colour)
    def sub(sel):
        mm=Mesh(); mm.v=V; mm.f=[f for f in faces if sel(np.mean([V[i][2] for i in f]))]; return mm
    cream=sub(lambda z:z<=ZSPLIT); toast=sub(lambda z:z>ZSPLIT)
    write(path,[(cream,(0.96,0.90,0.78),(0.25,0.25,0.25),0.25),(toast,(0.55,0.31,0.12),(0.15,0.1,0.07),0.25)])

# ---------------- OLED ----------------
def oled(path):
    cy=3.81  # centre of the 4 header pins (pitch 2.54)
    body=Mesh(); pcb=Mesh(); glass=Mesh(); act=Mesh(); pins=Mesh(); pad=Mesh()
    box(body,-1.27,1.27,-1.27,3*2.54+1.27,8.5,11.0)                 # male header plastic
    for i in range(4):
        box(pins,-0.32,0.32,i*2.54-0.32,i*2.54+0.32,6.0,12.9)       # header pins
    x0,x1=-1.9,36.1; W=12.0
    box(pcb,x0,x1,cy-W/2,cy+W/2,11.0,12.0)                           # module PCB 38x12x1
    gx0,gx1=x1-30.0,x1; GW=11.5
    box(glass,gx0,gx1,cy-GW/2,cy+GW/2,12.0,13.3)                     # glass/panel 30x11.5
    ax1=gx1-2.6; ax0=ax1-22.38
    box(act,ax0,ax1,cy-5.58/2,cy+5.58/2,13.3,13.34)                  # active area 22.38x5.58
    for i in range(4):
        box(pad,-0.55,0.55,i*2.54-0.55,i*2.54+0.55,12.0,12.04)       # solder pads on top of PCB
    write(path,[(body,(0.05,0.05,0.05),(0.2,0.2,0.2),0.3),(pins,(0.85,0.7,0.2),(0.8,0.7,0.3),0.6),
                (pcb,(0.04,0.12,0.45),(0.2,0.2,0.3),0.3),(glass,(0.02,0.02,0.03),(0.3,0.3,0.3),0.5),
                (act,(0.07,0.07,0.09),(0.4,0.4,0.4),0.7),(pad,(0.85,0.7,0.2),(0.8,0.7,0.3),0.6)])

if __name__=='__main__':
    out=sys.argv[1]; os.makedirs(out,exist_ok=True)
    keycap(os.path.join(out,'smores_keycap.wrl'))
    oled(os.path.join(out,'oled_091_128x32.wrl'))
