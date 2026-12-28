from pathlib import Path
import numpy as np, math, trimesh, shutil, json
from trimesh.visual.material import PBRMaterial
from trimesh.visual.texture import TextureVisuals
from PIL import Image, ImageDraw, ImageFilter

SRC=Path(__file__).resolve().parents[1]
OUT=SRC
if not OUT.exists(): shutil.copytree(SRC,OUT)
(OUT/'assets/models').mkdir(exist_ok=True)
(OUT/'assets/textures').mkdir(exist_ok=True)

class Builder:
  def __init__(self):self.groups={}
  def quad(self, mat,a,b,c,d,uvscale=(1,1)):
    g=self.groups.setdefault(mat,{'v':[],'uv':[],'f':[]})
    n=len(g['v']);g['v'] += [a,b,c,d]
    su,sv=uvscale;g['uv'] += [(0,0),(su,0),(su,sv),(0,sv)]
    g['f'] += [(n,n+1,n+2),(n,n+2,n+3)]
  def box(self,mat,c,s,angle=0):
    x,y,z=c;w,h,d=s
    ca,sa=math.cos(angle),math.sin(angle)
    def p(xx,yy,zz):return (x+xx*ca+zz*sa,y+yy,z-xx*sa+zz*ca)
    A=[p(-w/2,-h/2,-d/2),p(w/2,-h/2,-d/2),p(w/2,-h/2,d/2),p(-w/2,-h/2,d/2),p(-w/2,h/2,-d/2),p(w/2,h/2,-d/2),p(w/2,h/2,d/2),p(-w/2,h/2,d/2)]
    for inds in [(3,2,6,7),(1,0,4,5),(0,3,7,4),(2,1,5,6),(4,7,6,5),(0,1,2,3)]:self.quad(mat,*[A[i] for i in inds],(max(w,d)/2,max(h,1)/2))
  def tube(self,mat,y0,y1,r0,r1,segments=64,angle0=0,angle1=math.tau,cap=True,uv=(4,2)):
    for i in range(segments):
      a=angle0+(angle1-angle0)*i/segments; b=angle0+(angle1-angle0)*(i+1)/segments
      p=lambda r,y,t:(r*math.cos(t),y,r*math.sin(t))
      self.quad(mat,p(r0,y0,b),p(r0,y0,a),p(r1,y1,a),p(r1,y1,b),(uv[0]/segments,uv[1]))
      if cap:
        self.quad(mat,p(0,y0,a),p(r0,y0,a),p(r0,y0,b),p(0,y0,b),(.5,.5))
        self.quad(mat,p(0,y1,a),p(r1,y1,a),p(r1,y1,b),p(0,y1,b),(.5,.5))
  def ring(self,mat,y0,y1,r_in,r_out,segments=64):
    for j in range(segments):
      a=math.tau*j/segments; b=math.tau*(j+1)/segments
      p=lambda r,y,t:(r*math.cos(t),y,r*math.sin(t))
      self.quad(mat,p(r_out,y0,b),p(r_out,y0,a),p(r_out,y1,a),p(r_out,y1,b))
      self.quad(mat,p(r_in,y1,a),p(r_in,y1,b),p(r_out,y1,b),p(r_out,y1,a))
      self.quad(mat,p(r_in,y0,b),p(r_in,y0,a),p(r_in,y1,a),p(r_in,y1,b))
  def rod(self,mat,p0,p1,r=.04,sides=8):
    a=np.array(p0,float);b=np.array(p1,float);d=b-a;d/=np.linalg.norm(d)
    other=np.array([1,0,0]) if abs(d[0])<.9 else np.array([0,0,1])
    u=np.cross(d,other);u/=np.linalg.norm(u);v=np.cross(d,u)
    for i in range(sides):
      t=i*math.tau/sides;t2=(i+1)*math.tau/sides
      p=lambda center,ang: tuple(center + r*(math.cos(ang)*u + math.sin(ang)*v))
      self.quad(mat,p(a,t),p(a,t2),p(b,t2),p(b,t))
  def stone(self,mat,course,index,count,y,h,rlo,rhi,seed=0):
    a=(index+.10+(course%2)*.5)*math.tau/count
    b=(index+.90+(course%2)*.5)*math.tau/count
    p=lambda r,yy,theta:(r*math.cos(theta),yy,r*math.sin(theta))
    outer0=rlo+.07+(.025*math.sin(index*31+course*18)); outer1=rhi+.07+(.025*math.sin(index*31+course*18))
    verts=[p(outer0,y,a),p(outer0,y,b),p(outer1,y+h,b),p(outer1,y+h,a)]
    self.quad(mat,verts[1],verts[0],verts[3],verts[2],(1.0,.75))
    # inset seam and bevel create real modeled block thickness
    q=[p(rlo-.05,y,a),p(rlo-.05,y,b),p(rhi-.05,y+h,b),p(rhi-.05,y+h,a)]
    for inds in [(0,3,3,0),(0,1,1,0),(1,2,2,1),(3,2,2,3)]:
      ia,ib,ic,id=inds
      # avoid invalid faces; side walls
    self.quad(mat,verts[0],verts[3],q[3],q[0])
    self.quad(mat,verts[1],q[1],q[2],verts[2])
    self.quad(mat,verts[3],verts[2],q[2],q[3])

b=Builder()
# Thick hexagonal/polygonal base, distinct from tower height.
b.tube('limestone',-.35,2.35,6.15,5.66,48,cap=False,uv=(4,1))
for y,r0,r1 in [(.0,6.5,6.25),(2.5,5.75,5.57),(3.15,5.55,5.37),(9.7,4.49,4.32),(17.8,3.56,3.40),(21.85,3.2,3.17)]:
 b.ring('trim',y-.16,y+.18,r1-.25,r0,64)
# Inner structural masonry shell: sloped rather than a smooth primitive
b.tube('mortar',2.3,22.55,5.10,2.96,96,cap=False,uv=(8,7))
# Modeled blocks in staggered courses with real grout depth.
for course in range(29):
 y=2.45+course*.685
 r0=5.13-(y-2.3)/20.4*2.14
 r1=5.13-(y+.63-2.3)/20.4*2.14
 count=31 if course<12 else 27
 for j in range(count):
  material=['limestone','limestone','limestone_weather','limestone'][ (j*7+course*5) %4]
  b.stone(material,course,j,count,y,.635,r0,r1)
# Hexagonal porch door opening visual with real timber and wrought iron fittings.
b.box('wood',(0,1.63,5.82),(2.06,3.25,.20))
for dx in [-.86,.86]:b.box('trim',(dx,1.75,5.94),(.20,3.40,.25))
b.box('trim',(0,3.47,5.94),(2.12,.30,.40))
for y in [.70,2.08,3.15]:b.box('iron',(0,y,5.99),(1.85,.082,.1))
for x in [-.69,.69]:
 for y in [1.03,2.63]:b.box('iron',(x,y,6.05),(.13,.16,.12))
b.rod('iron',(-.30,1.4,6.07),(-.30,1.72,6.07),.043)
# Tiny view slits + stone hoods, fire hazard doors.
for y,an in [(7.6,1.2),(11.7,3.8),(15.9,.9),(19.4,4.1)]:
 r=5.1-(y-2.3)/20.4*2.13
 x,z=r*math.cos(an),r*math.sin(an)
 # box rotates yaw to align on circumference
 b.box('window',(x,y,z),(.58,1.26,.12),angle=-an+math.pi/2)
 # rough masonry window lip above
 b.box('trim',(x*1.01,y+.74,z*1.01),(.79,.15,.20),angle=-an+math.pi/2)
# Heavy limestone gallery and parapet with corbels and iron handrails.
b.ring('trim',22.37,23.03,2.8,4.25,64)
b.ring('limestone',22.99,23.32,3.07,4.08,64)
for i in range(34):
 a=math.tau*i/34
 b.box('trim',(3.77*math.cos(a),22.33,3.77*math.sin(a)),(.54,.72,.65),angle=-a)
for i in range(28):
 a=math.tau*i/28
 p=(4.08*math.cos(a),23.35,4.08*math.sin(a));q=(p[0],24.65,p[2])
 b.rod('iron',p,q,.043,8)
 for h in [23.58,24.48]:
  a2=a+math.tau/28;b.rod('iron',(4.08*math.cos(a),h,4.08*math.sin(a)),(4.08*math.cos(a2),h,4.08*math.sin(a2)),.027,6)
# Lantern house with bronze/copper frame, translucent glass panels.
b.ring('copper',23.58,23.96,2.35,2.75,36)
b.ring('copper',26.84,27.13,2.30,2.75,36)
for i in range(12):
 a=math.tau*i/12;a2=math.tau*(i+1)/12
 p=lambda y,t:(2.53*math.cos(t),y,2.53*math.sin(t))
 b.quad('glass',p(24.04,a),p(24.04,a2),p(26.78,a2),p(26.78,a),(.7,1))
 b.rod('iron',p(23.96,a),p(27.12,a),.078)
 b.rod('iron',p(25.6,a),p(25.6,a2),.038)
# Sixteenth-century oil flame with metal reflectors; no anachronistic Fresnel lens.
b.tube('brass',24.18,25.12,0.75,.68,28,cap=False)
b.tube('light',25.08,26.42,.80,.95,26,cap=False)
for i in range(5):b.ring('brass',24.90+i*.22,24.96+i*.22,.72,.93,26)
# Patinated copper cupola, seams and finial
for j in range(9):
 y0=27.07+j*.24;y1=y0+.24
 r0=2.91*(1-j/10)**.64+.12;r1=2.91*(1-(j+1)/10)**.64+.12
 b.tube('copper',y0,y1,r0,r1,48,cap=False)
for i in range(12):
 a=math.tau*i/12
 b.rod('iron',(2.89*math.cos(a),27.05,2.89*math.sin(a)),(.15*math.cos(a),29.31,.15*math.sin(a)),.018)
b.tube('brass',29.24,29.61,.24,.15,12)
b.rod('iron',(0,29.6,0),(0,31.5,0),.04)

colors={
 'limestone':[.88,.85,.78,1],'limestone_weather':[.73,.71,.66,1],
 'trim':[.91,.88,.80,1],'mortar':[.58,.55,.49,1],
 'wood':[.33,.20,.11,1],'iron':[.09,.10,.10,1],
 'window':[.03,.05,.07,1],'glass':[.57,.71,.74,.24],
 'copper':[.21,.34,.32,1],'brass':[.58,.41,.18,1],'light':[.97,.77,.36,1]
}
scene=trimesh.Scene()
for name,d in b.groups.items():
 mesh=trimesh.Trimesh(vertices=np.asarray(d['v'],dtype=np.float32),faces=np.asarray(d['f'],dtype=np.int32),process=False,validate=False)
 material=PBRMaterial(name=name,baseColorFactor=colors[name],roughnessFactor=.9 if name not in ('iron','glass','brass') else .25,metallicFactor=.6 if name in ('iron','brass','copper') else 0,alphaMode='BLEND' if name=='glass' else 'OPAQUE',doubleSided=name=='glass')
 mesh.visual=TextureVisuals(uv=np.asarray(d['uv'],dtype=np.float32),material=material)
 scene.add_geometry(mesh,geom_name=name,node_name=name)
outfile=OUT/'assets/models/FENER_1565_DETAYLI.glb'
outfile.write_bytes(trimesh.exchange.gltf.export_glb(scene))
print('GLB',outfile.stat().st_size,'triangles',sum(len(d['f']) for d in b.groups.values()),'materials',list(b.groups))

# New independently editable PBR textures, all 1024px: weathered limestone, aged metal, mortar
rng=np.random.default_rng(1565)
size=1024

def fractal(seed=0):
 rr=np.random.default_rng(seed);acc=np.zeros((size,size),np.float32)
 for n,w in [(8,.55),(24,.24),(90,.13),(300,.08),(1024,.04)]:
  ar=(rr.random((n,n))*255).astype('uint8')
  im=Image.fromarray(ar).resize((size,size),Image.Resampling.BICUBIC)
  acc+=np.asarray(im,dtype=np.float32)/255*w
 return acc

def save(name,base,rough=230,kind='stone',seed=1):
 noise=fractal(seed);tone=(noise-.50)
 if kind=='stone':
  a=np.zeros((size,size,3),dtype=np.float32)
  for c in range(3):a[:,:,c]=base[c]*(1+tone*.32)
  # mineral flecks and vertical centuries of weathering
  streak=np.sin(np.arange(size)[None,:]*.19+fractal(seed+4)*12.)*.06
  a*= (1-streak[:,:,None])
 elif kind=='copper':
  patina=fractal(seed+6)
  a=np.zeros((size,size,3),np.float32)
  for c in range(3):a[:,:,c]=base[c]*(.72+.62*patina)
  moss=np.clip((patina-.47)*2.0,0,.65)
  a[:,:,1]+=moss*32;a[:,:,2]+=moss*42
 else:
  a=np.zeros((size,size,3),np.float32)
  for c in range(3):a[:,:,c]=base[c]*(1+tone*.23)
 a=np.clip(a,0,255).astype('uint8')
 im=Image.fromarray(a,'RGB')
 # abrasion and hairline fissures on stone
 if kind=='stone':
  d=ImageDraw.Draw(im,'RGBA');rr=np.random.default_rng(seed+77)
  for _ in range(250):
   x=int(rr.uniform(0,size));y=int(rr.uniform(0,size));dx=int(rr.uniform(-50,60));dy=int(rr.uniform(-4,11))
   d.line([(x,y),(x+dx//2,y+dy//2),(x+dx,y+dy)],fill=(62,53,44,int(rr.uniform(12,68))),width=int(rr.integers(1,3)))
 im.save(OUT/f'assets/textures/pro_{name}_albedo.jpg',quality=90,subsampling=0)
 height=fractal(seed+1)
 gy,gx=np.gradient(height)
 norm=np.stack([-gx*9,-gy*9,np.ones_like(gx)*.36],axis=2)
 norm/=np.maximum(np.linalg.norm(norm,axis=2,keepdims=True),.01)
 normimg=np.clip((norm*.5+.5)*255,0,255).astype('uint8')
 Image.fromarray(normimg,'RGB').save(OUT/f'assets/textures/pro_{name}_normal.png',optimize=True)
 r=np.clip(rough+(fractal(seed+2)-.5)*42,0,255).astype('uint8')
 Image.fromarray(r,'L').save(OUT/f'assets/textures/pro_{name}_roughness.jpg',quality=91)

save('limestone',(209,202,184),234,seed=481)
save('copper',(65,94,87),174,'copper',seed=377)
save('mortar',(111,104,91),248,'mortar',seed=26)
# coarse stone bigger maps used both tower and island rock surfaces
save('rock',(118,113,106),251,seed=590)
print('TOTAL TEXTURES',len(list((OUT/'assets/textures').iterdir())))
