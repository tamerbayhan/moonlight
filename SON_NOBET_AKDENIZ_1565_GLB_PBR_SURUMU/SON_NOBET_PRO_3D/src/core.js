const THREE = window.__SON_NOBET_THREE;
if (!THREE) throw new Error('Three.js yüklenemedi. Baslatıcıyı kullanın.');
'use strict';
/* ======================================================================
 * SON NÖBET: 1565 — tek dosyalık oyun / veri odaklı mimari
 * MODÜLLER: DATA · WORLD · AUDIO · ENEMIES · BUILDINGS · WEAPONS · SAVE · GAME
 * Yeni içerik: DATA.ENEMIES / DATA.BUILDINGS / DATA.LEVELS nesnelerine ekle.
 * ====================================================================== */
const $ = id => document.getElementById(id);
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const lerp=(a,b,t)=>a+(b-a)*t;
const rnd=(a,b)=>a+Math.random()*(b-a);
const PI=Math.PI;
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
const css=(x)=>String(x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const G={game:null,render:null,audio:null};
function mat(hex,rough=.9,metal=0){return new THREE.MeshStandardMaterial({color:hex,roughness:rough,metalness:metal});}
const M={stone:mat(0xc9c3ad,1),stoneAlt:mat(0xb0b0a0,1),stoneShadow:mat(0x9b9c91,1),wood:mat(0x72543c,.96),woodLight:mat(0x9f8061,.98),woodDark:mat(0x41362f,.96),metal:mat(0x474945,.42,.65),bronze:mat(0x876b46,.51,.52),canvas:mat(0xdcd2b9,1),canvas2:mat(0xcbbd9d,1),brick:mat(0xb7a595,1),rope:mat(0xb2a17d,1),grass:mat(0x687a61,1),sand:mat(0xc2b49a,1),red:mat(0x994e3b,1),orange:mat(0xf69b49,.64),black:mat(0x211f1d,.92),white:mat(0xf2ead5,1)};
function mesh(geom,material,parent,x=0,y=0,z=0,shadow=true){const o=new THREE.Mesh(geom,material);o.position.set(x,y,z);o.castShadow=shadow;o.receiveShadow=shadow;parent.add(o);return o;}
function box(parent,x,y,z,sx,sy,sz,m,shadow=true){return mesh(new THREE.BoxGeometry(sx,sy,sz),m,parent,x,y,z,shadow);}
function cyl(parent,x,y,z,top,bottom,h,m,segments=12){return mesh(new THREE.CylinderGeometry(top,bottom,h,segments),m,parent,x,y,z);}
function ball(parent,x,y,z,rx,ry,rz,m){const o=mesh(new THREE.SphereGeometry(1,10,7),m,parent,x,y,z);o.scale.set(rx,ry,rz);return o;}
function rod(parent,a,b,r,m){const d=b.clone().sub(a),mid=a.clone().add(b).multiplyScalar(.5);const o=cyl(parent,mid.x,mid.y,mid.z,r,r,d.length(),m,6);o.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());return o;}
function remove3d(o){if(!o)return;if(o.parent)o.parent.remove(o);
 // Dispose per-object geometry after sinking / destroyed buildings, keep shared texture materials intact.
 if(!o.userData?.sharedAsset)o.traverse?.(node=>{if(node.isMesh&&node.geometry)node.geometry.dispose();});
}
function terrainHeight(x,z){
 const r=Math.hypot(x,z),jag=.75*Math.sin(x*.16+z*.07)+.48*Math.sin(z*.29-x*.14);
 const plateau=9.5+2.6*(1-clamp(r/67,0,1))+jag*.35;
 const shore=clamp((r-55)/20,0,1);return lerp(plateau,-1.8,shore*shore*(3-2*shore));
}
function seaH(x,z,t){return .20*Math.sin(t*1.6+x*.07+z*.1)+.14*Math.sin(t*1.1-z*.12+x*.03);}
function seedNoiseTex(kind){const canvas=document.createElement('canvas');canvas.width=256;canvas.height=256;const c=canvas.getContext('2d');c.fillStyle=kind==='wood'?'#887055':'#cac3ae';c.fillRect(0,0,256,256);for(let i=0;i<1100;i++){const x=Math.random()*256,y=Math.random()*256,len=kind==='wood'?rnd(8,60):rnd(.7,10);c.fillStyle=kind==='wood'?'rgba(47,32,22,.11)':'rgba(64,59,47,.09)';c.fillRect(x,y,len,kind==='wood'?rnd(.5,1.6):rnd(.5,3))}const tex=new THREE.CanvasTexture(canvas);tex.wrapS=tex.wrapT=THREE.RepeatWrapping;tex.colorSpace=THREE.SRGBColorSpace;return tex;}
M.wood.side=THREE.DoubleSide;M.woodDark.side=THREE.DoubleSide;
// Fallback procedural textures exist; the actual game reads external PBR maps from assets/textures/.
function paintTexture(kind,seed=31){let st=seed;const rand=()=>{st=(1664525*st+1013904223)>>>0;return st/4294967296};
 const canvas=document.createElement('canvas');canvas.width=canvas.height=512;const c=canvas.getContext('2d');
 const colors={limestone:'#ded6c3',slate:'#9b9587',timber:'#775f49',sail:'#e0d5bf',roof:'#985846',cliff:'#8b8177',plaster:'#eee5d4'};
 c.fillStyle=colors[kind]||'#b0a391';c.fillRect(0,0,512,512);
 if(kind==='limestone'||kind==='plaster'||kind==='cliff'||kind==='slate'){
  // Mineral grains, strata, lime streaks and weathering.
  for(let i=0;i<24000;i++){const x=rand()*512,y=rand()*512,v=rand(),a=(kind==='cliff'?.14:.055)*v;
   c.fillStyle=v>.5?`rgba(49,43,37,${a})`:`rgba(251,245,227,${a})`;c.fillRect(x,y,1+rand()*9,.6+rand()*4);}
  for(let i=0;i<110;i++){const x=rand()*512,y=rand()*512;c.strokeStyle=`rgba(69,55,45,${.025+rand()*.09})`;c.lineWidth=.6+rand()*2;c.beginPath();c.moveTo(x,y);c.bezierCurveTo(x+22,y-4,x+52,y+7,x+95,y+rand()*11);c.stroke();}
  if(kind==='limestone'){c.lineWidth=1.6;for(let y=0;y<512;y+=47){c.strokeStyle='rgba(80,72,65,.14)';c.beginPath();c.moveTo(0,y+rand()*5);c.lineTo(512,y+rand()*6);c.stroke();}}
 }else if(kind==='roof'){
  for(let y=0;y<512;y+=31)for(let x=-35;x<540;x+=46){const xx=x+((y/31)%2)*22;c.fillStyle=`rgba(63,30,20,${.13+rand()*.18})`;c.fillRect(xx,y,43,29);c.strokeStyle='rgba(244,189,143,.15)';c.strokeRect(xx+1,y+1,39,26);}
 }else if(kind==='timber'){
  for(let i=0;i<950;i++){c.strokeStyle=`rgba(${rand()>.5?'38,25,18':'221,196,156'},${.04+rand()*.16})`;c.lineWidth=.5+rand()*2;c.beginPath();const x=rand()*512,y=rand()*512;c.moveTo(x,y);c.lineTo(x+rand()*5,y+20+rand()*110);c.stroke();}
 }else if(kind==='sail'){
  for(let x=0;x<512;x+=18){c.strokeStyle='rgba(93,80,66,.09)';c.lineWidth=.7;c.beginPath();c.moveTo(x,0);c.lineTo(x,512);c.stroke();}
  for(let i=0;i<4500;i++){const x=rand()*512,y=rand()*512;c.fillStyle=`rgba(65,54,45,${rand()*.05})`;c.fillRect(x,y,rand()*2+1,rand()*4+1);}
 }
 const t=new THREE.CanvasTexture(canvas);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t;}
// Her yüzey kendi yerel PBR albedo + normal + roughness dokusunu yükler.
const textureLoader=new THREE.TextureLoader();
function setPBR(material, name, repeatX=1, repeatY=1, strength=.5){
  const base='./assets/textures/'+name;
  const init=(t,srgb=false)=>{t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(repeatX,repeatY);t.anisotropy=Math.min(8, window.__MAX_ANISO||8);if(srgb)t.colorSpace=THREE.SRGBColorSpace;return t;};
  material.map=init(textureLoader.load(base+'_albedo.jpg'),true);
  material.normalMap=init(textureLoader.load(base+'_normal.png'));
  material.roughnessMap=init(textureLoader.load(base+'_roughness.jpg'));
  material.normalScale=new THREE.Vector2(strength,strength);
  material.color.set(0xffffff);material.needsUpdate=true;
}
setPBR(M.stone,'limestone',2,3,.34);setPBR(M.stoneAlt,'plaster',1.5,2,.24);
setPBR(M.stoneShadow,'slate',2,2,.65);setPBR(M.wood,'timber',1.5,2,.35);
setPBR(M.canvas,'sail',2,1.5,.20);setPBR(M.canvas2,'sail',1,1,.18);
M.canvas2.color.set(0xded8c8);M.canvas.side=M.canvas2.side=THREE.DoubleSide;
M.woodLight.map=M.wood.map;M.woodLight.normalMap=M.wood.normalMap;M.woodLight.normalScale=new THREE.Vector2(.35,.35);M.woodLight.color.set(0xbda68d);M.woodLight.needsUpdate=true;
M.woodDark.map=M.wood.map;M.woodDark.normalMap=M.wood.normalMap;M.woodDark.normalScale=new THREE.Vector2(.32,.32);M.woodDark.color.set(0x66564b);M.woodDark.needsUpdate=true;
M.roof=mat(0xffffff,1);setPBR(M.roof,'roof',2,2,.52);M.roof.side=THREE.DoubleSide;
M.cliff=mat(0xffffff,1);setPBR(M.cliff,'cliff',4,2,.9);M.cliff.side=THREE.DoubleSide;
M.plaster=mat(0xffffff,.98);setPBR(M.plaster,'plaster',1,1,.29);
M.sand=mat(0xffffff,1);setPBR(M.sand,'sand',1,1,.48);
// High-frequency PBR assets (1024px) independently packaged with the 3D models.
setPBR(M.cliff,'pro_rock',4,3,.7);
setPBR(M.stone,'pro_limestone',2,3,.45);
setPBR(M.wood,'pro_wood',1.5,2,.48);
for(const m of [M.woodLight,M.woodDark]){m.map=M.wood.map;m.normalMap=M.wood.normalMap;m.roughnessMap=M.wood.roughnessMap;m.needsUpdate=true;}
setPBR(M.canvas,'pro_sail',1.3,1.6,.38);
setPBR(M.canvas2,'pro_sail',1.6,1.7,.30);
setPBR(M.roof,'pro_roof',1.3,1.3,.52);

export { THREE, $, clamp, lerp, rnd, PI, V, css, G, M, mat, mesh, box, cyl, ball, rod, remove3d, terrainHeight, seaH, seedNoiseTex, paintTexture, setPBR };
