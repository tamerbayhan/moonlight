"""Hand-authored Mediterranean vessel GLB meshes; untextured meshes use external PBR materials in game."""
from pathlib import Path
import numpy as np, math, trimesh
from trimesh.visual.material import PBRMaterial
from trimesh.visual.texture import TextureVisuals
src=Path(__file__).with_name('author_fener.py').read_text()
block=src[src.index('class Builder:'):src.index('\nb=Builder()')]
ns={'math':math,'np':np}
exec(block,ns)
Builder=ns['Builder']
DEST=Path(__file__).resolve().parents[1]/'assets/models'
colors={'hull':[.44,.25,.13,1],'hull_dark':[.22,.13,.07,1],'deck':[.55,.37,.23,1],'canvas':[.88,.83,.72,1],'canvas_red':[.64,.35,.28,1],'rope':[.52,.40,.27,1],'iron':[.11,.12,.12,1],'brass':[.57,.43,.22,1]}

def make_ship(name,heavy=False):
 b=Builder()
 length=19 if heavy else 13
 width=3.75 if heavy else 2.55
 mid=length/2
 stations=[(-.55,.12),(-.45,.50),(-.29,.82),(-.05,1.0),(.18,.95),(.38,.70),(.51,.12)]
 # Hull shell constructed from curved continuous sections, convex stem and stern.
 for i in range(len(stations)-1):
  zz,f=stations[i];zz2,f2=stations[i+1]
  z0=zz*length;z1=zz2*length
  for side in [-1,1]:
   p=lambda x,y,z:(x,y,z)
   # bulging and tapering wooden hull sides
   a=p(side*width*f,.48,z0);bb=p(side*width*f2,.48,z1)
   c=p(side*width*f2*.61,-2.3,z1);d=p(side*width*f*.61,-2.3,z0)
   b.quad('hull' if side==1 else 'hull_dark',a,bb,c,d,(2,1))
   # gunwale lip and interior body plank
   b.quad('deck',a,bb,(side*width*f2,.90,z1),(side*width*f,.90,z0))
  # keel
  b.quad('hull_dark',(-width*f*.61,-2.3,z0),(-width*f2*.61,-2.3,z1),(width*f2*.61,-2.3,z1),(width*f*.61,-2.3,z0))
 # deck plank strips, hull shell mostly closed
 for j in range(9):
  z0=((-j/9)*.90+.38)*length; z1=((-(j+1)/9)*.90+.38)*length
  for k in range(8):
   x0=(k/8*2-1)*width*.75;x1=((k+1)/8*2-1)*width*.75
   b.quad('deck',(x0,.56,z0),(x1,.56,z0),(x1,.56,z1),(x0,.56,z1),(.45,.45))
 # Hull planking separated by iron pin tracks
 for y in [-1.8,-.9,.0]:
  for side in [-1,1]:
   for i in range(len(stations)-1):
    z0,f=stations[i];z1,f2=stations[i+1]
    b.rod('hull_dark',(side*(width*f*.75),y,z0*length),(side*(width*f2*.75),y,z1*length),.035)
 # Stern timberwork / aft captain's cabin
 b.box('hull',(0,1.17,length*.33),(width*1.25,1.35,length*.17))
 b.box('deck',(0,1.85,length*.33),(width*1.35,.24,length*.19))
 # Raised forecastle for kalyon
 if heavy:
  b.box('hull',(0,1.04,-length*.34),(width*1.05,.92,length*.24))
  b.box('deck',(0,1.60,-length*.34),(width*1.08,.2,length*.24))
 # Bulwarks, carved railing, cannon ports
 for side in [-1,1]:
  b.box('hull_dark',(side*width*.85,1.02,0),(.15,.84,length*.70))
  for j in range(8 if heavy else 5):
   zz=(j/(7 if heavy else 4)-.5)*length*.64
   b.box('iron',(side*width*.89,1.22,zz),(.17,.42,.48))
   if heavy:
    b.rod('iron',(side*width*.7,.82,zz),(side*(width+.65),.82,zz),.12)
  for j in range(13 if heavy else 9):
   zz=(j/(12 if heavy else 8)-.5)*length*.7
   b.rod('rope',(side*width*.81,1.3,zz),(side*width*.81,1.9,zz),.025)
 # Masts and shrouds
 masts=3 if heavy else 2
 zs=[-length*.27,0,length*.27] if heavy else [-length*.13,length*.21]
 for j,zz in enumerate(zs):
  ht=(18 if heavy else 13)*(1-.14*j)
  b.rod('hull_dark',(0,.5,zz),(0,ht,zz),.13)
  # Lateen Mediterranean sails on galleys; taller square canvas on great ship
  if heavy:
   for sidx in range(2 if j!=2 else 1):
    ylo=ht*(.23+sidx*.32);yhi=ht*(.48+sidx*.32)
    span=width*(.95 if j==2 else 1.40)*(1-sidx*.22)
    b.rod('hull_dark',(-span,yhi,zz),(span,yhi,zz),.055)
    # sail with wind billow and multiple subdivisions
    rows,cols=8,12
    for u in range(rows):
     for v in range(cols):
      def q(ui,vi):
       fx=vi/cols*2-1; fy=ui/rows
       bow=.55*math.sin(math.pi*vi/cols)*math.sin(math.pi*ui/rows)
       return (fx*span*(1-.1*fy),ylo+(yhi-ylo)*fy,zz+bow)
      b.quad('canvas',q(u,v),q(u,v+1),q(u+1,v+1),q(u+1,v),(1/cols,1/rows))
      # seam not modeled on every tile to keep FPS steady
  else:
   sw=width*2.1;upper=ht*.9;lower=ht*.22
   pa=(-sw*.35,upper,zz);pb=(sw*.98,upper*.91,zz);pc=(-sw*.55,lower,zz+.35)
   b.rod('hull_dark',pa,pb,.060)
   for u in range(12):
    f0=u/12;f1=(u+1)/12
    top0=tuple(np.array(pa)*(1-f0)+np.array(pb)*f0)
    top1=tuple(np.array(pa)*(1-f1)+np.array(pb)*f1)
    low0=tuple(np.array(pc)*(1-f0)+np.array((0,lower,zz+.48))*f0)
    low1=tuple(np.array(pc)*(1-f1)+np.array((0,lower,zz+.48))*f1)
    b.quad('canvas_red' if j else 'canvas',top0,top1,low1,low0,(.6,1))
  for side in [-1,1]:
   b.rod('rope',(0,ht*.9,zz),(side*width*.92,.95,zz+length*.23),.025)
   b.rod('rope',(0,ht*.9,zz),(side*width*.92,.95,zz-length*.23),.025)
 # Oars for galley (real mechanical profile)
 if not heavy:
  for i in range(11):
   zz=(i/10-.5)*length*.67
   for side in [-1,1]:
    b.rod('deck',(side*width*.72,.53,zz),(side*width*2.4,-.33,zz+.60),.052)
 # Flags / Ottoman-era Mediterranean red privateers
 b.box('canvas_red',(.53,ht+.05,zs[-1]),(1.20,.74,.09))
 # copper joints, beak and stern embellishments
 b.rod('hull_dark',(0,.34,-length*.48),(0,.57,-length*.72),.13)
 b.box('brass',(0,2.12,length*.37),(width*.55,.12,.18))
 # export a separate static GLB for each hull class
 scene=trimesh.Scene()
 for name2,d in b.groups.items():
  mesh=trimesh.Trimesh(vertices=np.asarray(d['v'],np.float32),faces=np.asarray(d['f'],np.int32),process=False)
  mat=PBRMaterial(name=name2,baseColorFactor=colors[name2],metallicFactor=.2 if name2 in ['iron','brass'] else 0,roughnessFactor=.85,doubleSided=name2.startswith('canvas'))
  mesh.visual=TextureVisuals(uv=np.asarray(d['uv'],np.float32),material=mat)
  scene.add_geometry(mesh,geom_name=name2,node_name=name2)
 target=DEST/name
 target.write_bytes(trimesh.exchange.gltf.export_glb(scene))
 print(name, target.stat().st_size,'tris',sum(len(d['f']) for d in b.groups.values()))

make_ship('KADIRGA_1565.glb',False)
make_ship('KUSATMA_KALYONU_1565.glb',True)
