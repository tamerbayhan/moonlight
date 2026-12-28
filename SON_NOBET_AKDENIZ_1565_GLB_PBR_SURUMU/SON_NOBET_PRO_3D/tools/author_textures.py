from pathlib import Path
import numpy as np, math
from PIL import Image,ImageDraw,ImageFilter
OUT=Path(__file__).resolve().parents[1]/'assets/textures';S=1024
rng=np.random.default_rng(1565)
def turbulence(seed):
 r=np.random.default_rng(seed);acc=np.zeros((S,S),np.float32)
 for n,w in [(8,.50),(48,.20),(256,.16),(1024,.08)]:
  arr=(r.random((n,n))*255).astype('uint8')
  acc+=np.asarray(Image.fromarray(arr).resize((S,S),Image.Resampling.BICUBIC),np.float32)/255*w
 return acc
for kind in ['sail','wood','roof']:
 noise=turbulence({'sail':7,'wood':83,'roof':67}[kind]);yy,xx=np.mgrid[:S,:S]
 if kind=='sail':
  base=np.array([216,209,191]);weave=(np.sin(xx*1.45)+np.sin(yy*1.68))*.027
  height=noise*.38 + weave + np.sin(xx*.041)*.03
  shade=1+(noise-.24)*.22+weave*.5
  rough=233
 elif kind=='wood':
  base=np.array([118,78,51]);grain=np.sin(xx*.016+np.sin(yy*.018)*2+noise*13)*.08 + np.sin(xx*.31+noise*5)*.02
  height=noise*.40+grain*.55
  shade=.90+noise*.30+grain
  rough=207
 else:
  base=np.array([153,89,63]);grout=(yy%95<5)|(xx%150<5)
  grain=np.sin(xx*.025)*.023
  height=noise*.45+grain+grout*(-.08)
  shade=.92+noise*.25+np.where(grout,-.27,0)
  rough=224
 img=np.clip(base[None,None,:]*shade[:,:,None],0,255).astype('uint8')
 pil=Image.fromarray(img,'RGB')
 dr=ImageDraw.Draw(pil,'RGBA');rr=np.random.default_rng(212+len(kind))
 if kind=='sail':
  for x in range(0,S,144):
   dr.line([(x,0),(x,S)],fill=(101,91,77,35),width=3)
   dr.line([(x+2,0),(x+2,S)],fill=(246,239,213,28),width=2)
  for i in range(200):
   x=int(rr.uniform(0,S));y=int(rr.uniform(0,S));
   dr.line([(x,y),(x+3,y+int(rr.uniform(1,8)))],fill=(71,70,62,int(rr.uniform(9,31))),width=1)
 elif kind=='wood':
  for i in range(220):
   x=int(rr.uniform(0,S));y=int(rr.uniform(0,S))
   dr.line([(x,y),(x+int(rr.uniform(-3,4)),y+int(rr.uniform(14,95)))],fill=(37,25,17,int(rr.uniform(10,50))),width=1)
 elif kind=='roof':
  for y in range(0,S,95):
   dr.line([(0,y),(S,y)],fill=(48,39,30,65),width=3)
   for x in range(0,S,150):
    xx1=(x+((y//95)%2)*70)%S
    dr.line([(xx1,y),(xx1,y+94)],fill=(51,38,27,47),width=2)
 pil.save(OUT/f'pro_{kind}_albedo.jpg',quality=90)
 gy,gx=np.gradient(height)
 norm=np.stack([-gx*5,-gy*5,np.ones_like(gx)*.40],axis=2)
 norm/=np.maximum(np.linalg.norm(norm,axis=2,keepdims=True),.01)
 Image.fromarray(np.clip((norm*.5+.5)*255,0,255).astype('uint8'),'RGB').save(OUT/f'pro_{kind}_normal.png',optimize=True)
 roughmap=np.clip(rough+(noise-.22)*18,0,255).astype('uint8')
 Image.fromarray(roughmap,'L').save(OUT/f'pro_{kind}_roughness.jpg',quality=90)
 print(kind,'ready')
