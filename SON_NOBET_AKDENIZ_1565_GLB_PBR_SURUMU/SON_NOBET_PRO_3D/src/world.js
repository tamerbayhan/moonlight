/* SON NÖBET — world modülü. */
import { DATA } from './config.js';
import { loadStaticGLB } from './model-loader.js';
import { THREE, $, clamp, lerp, rnd, PI, V, css, G, M, mat, mesh, box, cyl, ball, rod, remove3d, terrainHeight, seaH } from './core.js';
class World{
 constructor(){
   this.renderer=new THREE.WebGLRenderer({canvas:$('world'),antialias:true,alpha:false,powerPreference:'high-performance'});
   this.renderer.setPixelRatio(Math.min(devicePixelRatio,1.6));this.renderer.setSize(innerWidth,innerHeight);this.renderer.shadowMap.enabled=true;this.renderer.shadowMap.type=THREE.PCFSoftShadowMap;this.renderer.outputColorSpace=THREE.SRGBColorSpace;
   this.renderer.toneMapping=THREE.ACESFilmicToneMapping;this.renderer.toneMappingExposure=1.19;this.renderer.setClearColor(0x839da8);
   this.scene=new THREE.Scene();this.scene.background=new THREE.Color(0x8ea9b2);this.scene.fog=new THREE.FogExp2(0xa5b8b9,.00175);
   this.camera=new THREE.PerspectiveCamera(75,innerWidth/innerHeight,.08,850);this.scene.add(this.camera);
   this.ambient=new THREE.HemisphereLight(0xcadce8,0x675d4a,1.35);this.scene.add(this.ambient);
   this.sun=new THREE.DirectionalLight(0xffddb6,2.85);this.sun.position.set(-160,180,90);this.sun.castShadow=true;this.sun.shadow.mapSize.set(2048,2048);this.sun.shadow.camera.left=-140;this.sun.shadow.camera.right=140;this.sun.shadow.camera.top=140;this.sun.shadow.camera.bottom=-140;this.sun.shadow.camera.near=1;this.sun.shadow.camera.far=420;this.sun.shadow.bias=-.001;this.scene.add(this.sun);
   this.shipMaterials={};this.clock=0;this.gulls=[];this.clouds=[];this.reefs=[];this.wrecks=[];this.rain=[];this.group=new THREE.Group();this.scene.add(this.group);
   this.buildSky();this.buildSea();this.buildLand();this.buildCliffs();this.buildLighthouse();this.buildTowerStairs();this.loadShipModels();this.buildKeepersQuarters();this.buildPier();this.buildVegetation();this.buildClouds();this.buildRain();this.buildGulls();this.makeWeaponViews();
   this.raycaster=new THREE.Raycaster();this.raycaster.far=80;
   addEventListener('resize',()=>this.resize());this.resize();
 }
 resize(){const w=innerWidth,h=innerHeight;this.camera.aspect=w/h;this.camera.updateProjectionMatrix();this.renderer.setSize(w,h);}
 buildSky(){const geo=new THREE.SphereGeometry(760,44,24);this.sky=mesh(geo,new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,uniforms:{uSun:{value:V(-.4,.4,.7)},uTime:{value:0}},vertexShader:`varying vec3 vDir; void main(){vDir=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`varying vec3 vDir;uniform vec3 uSun;uniform float uTime;void main(){float h=clamp(vDir.y*.5+.5,0.,1.);vec3 low=vec3(.70,.69,.62);vec3 mid=vec3(.46,.66,.74);vec3 high=vec3(.21,.40,.55);vec3 sky=mix(low,mid,smoothstep(.03,.5,h));sky=mix(sky,high,smoothstep(.45,.99,h));float sunPow=pow(max(dot(normalize(vDir),normalize(uSun)),0.),55.);sky+=vec3(1.,.56,.29)*sunPow*.55;float wispy=sin(vDir.x*18.+uTime*.002)*sin(vDir.z*13.)*.017;sky+=wispy;gl_FragColor=vec4(sky,1.);}`}),this.scene,0,0,0,false);}
 buildSea(){const geo=new THREE.PlaneGeometry(1600,1600,116,116);geo.rotateX(-PI/2);this.seaUniforms={uTime:{value:0},uSun:{value:V(-.6,.3,.75)},uWind:{value:V(1,0,.4)},uFog:{value:new THREE.Color(0x8eb4b6)}};
 const m=new THREE.ShaderMaterial({uniforms:this.seaUniforms,side:THREE.DoubleSide,vertexShader:`uniform float uTime;varying vec3 vPos;varying float vH;void main(){vec3 p=position;float h=.22*sin(p.x*.06+uTime*1.2+p.z*.10)+.15*sin(p.x*.11-p.z*.08+uTime*1.8)+.05*sin(p.z*.31+uTime*2.4);p.y+=h;vPos=p;vH=h;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,fragmentShader:`uniform float uTime;uniform vec3 uSun;uniform vec3 uFog;varying vec3 vPos;varying float vH;void main(){float x=vPos.x,z=vPos.z;float hx=.012*cos(x*.06+uTime*1.2+z*.10)+.016*cos(x*.11-z*.08+uTime*1.8);float hz=.022*cos(x*.06+uTime*1.2+z*.10)-.012*cos(x*.11-z*.08+uTime*1.8);vec3 n=normalize(vec3(-hx,1.,-hz));vec3 view=normalize(cameraPosition-vPos);vec3 sun=normalize(uSun);float spec=pow(max(dot(reflect(-sun,n),view),0.),75.);float fres=pow(1.-max(dot(view,n),0.),3.);float noise=sin(x*.09+z*.13+uTime*.7)*.035+sin(z*.23-x*.15+uTime)*.018;vec3 dark=vec3(.063,.23,.30),light=vec3(.18,.48,.51);vec3 c=mix(dark,light,clamp(.45+vH*.55+noise,0.,1.));c+=spec*vec3(1.,.77,.53)*.9;c+=fres*.21*vec3(.43,.61,.62);float dist=length(cameraPosition-vPos);c=mix(c,uFog,1.-exp(-dist*.0025));gl_FragColor=vec4(c,1.);}`});this.sea=mesh(geo,m,this.group,0,0,0,false);this.sea.receiveShadow=false;}
 buildLand(){const positions=[],colors=[],uvs=[],indices=[];const rings=64,sides=100;for(let i=0;i<=rings;i++){const r=i/rings*74;for(let j=0;j<=sides;j++){const a=j/sides*PI*2,x=Math.cos(a)*r,z=Math.sin(a)*r,h=terrainHeight(x,z);positions.push(x,h,z);uvs.push(x/24,z/24);const nr=rnd(-.035,.035);let c;if(r>57)c=new THREE.Color(0xede0c8);else if(r>36)c=new THREE.Color(0xc4c7b4);else c=new THREE.Color(0xd1cbb7);c.offsetHSL(0,nr,nr);colors.push(c.r,c.g,c.b);if(i<rings&&j<sides){const a=i*(sides+1)+j,b=a+sides+1;indices.push(a,a+1,b,a+1,b+1,b);}}}const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));geo.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));geo.setAttribute('uv',new THREE.Float32BufferAttribute(uvs,2));geo.setIndex(indices);geo.computeVertexNormals();this.land=mesh(geo,new THREE.MeshStandardMaterial({vertexColors:true,roughness:1,map:M.sand.map,normalMap:M.sand.normalMap,normalScale:new THREE.Vector2(.40,.40),side:THREE.DoubleSide}),this.group);this.land.receiveShadow=true;this.land.castShadow=false;
 // Kıyı yolları ve düzlenmiş taş basamaklar
 const pathMat=mat(0xb6a48a,1);for(let i=0;i<23;i++){const z=lerp(-3,45,i/22),x=lerp(-11,20,i/22)+Math.sin(i*.4)*1.5;const y=terrainHeight(x,z);const p=box(this.group,x,y+.07,z,3.6,.12,2.2,pathMat,false);p.rotation.y=rnd(-.25,.25);}
 // Uzak kıyıdaki yarı batık kayalıklar, geçit işaretleri
 for(let i=0;i<27;i++){const a=i*2.399,r=rnd(73,121),x=Math.sin(a)*r,z=Math.cos(a)*r;if(i%5===0)continue;const radius=rnd(2.1,4.8);const rock=ball(this.group,x,rnd(-.6,.3),z,radius,rnd(1.5,3.5),rnd(2.4,5.4),i%2?M.stoneShadow:M.stoneAlt);rock.rotation.y=rnd(0,3);this.reefs.push({x,z,radius:radius+2.5});}}
 buildCliffs(){
  // Jagged high-coast vertical cliff geology: layered faceted strata rather than a flat circular island.
  const N=208,LAY=10,verts=[],colors=[],uvs=[],indices=[];const cols=[0x615e5d,0x898279,0x9e9185,0xb9aea0,0x807c75];
  for(let j=0;j<=LAY;j++)for(let i=0;i<=N;i++){
   const a=i/N*PI*2,noise=Math.sin(a*11)*1.4+Math.sin(a*29+2)*.75+Math.sin(a*67)*.43;
   const r=62.5+noise + (j/LAY)*4.6 + Math.sin(a*17+j*.6)*j/LAY*.9;
   const x=Math.cos(a)*r,z=Math.sin(a)*r,top=terrainHeight(x,z);
   const y=lerp(top+1.1,-6,j/LAY)+Math.sin(a*37+j*2.1)*.44;
   verts.push(x,y,z);uvs.push(i/N*6,j/LAY*3);
   const k=(i*13+j*17)%5, c=new THREE.Color(cols[k]);c.multiplyScalar(lerp(1.08,.65,j/LAY)*(1+Math.sin(a*53+j)*.12));colors.push(c.r,c.g,c.b);
   if(i<N&&j<LAY){const b=j*(N+1)+i;indices.push(b,b+N+1,b+1,b+1,b+N+1,b+N+2);}
  }
  const geom=new THREE.BufferGeometry();geom.setAttribute('position',new THREE.Float32BufferAttribute(verts,3));geom.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));geom.setAttribute('uv',new THREE.Float32BufferAttribute(uvs,2));geom.setIndex(indices);geom.computeVertexNormals();
  const cliffMat=M.cliff.clone();cliffMat.vertexColors=true;cliffMat.flatShading=true;cliffMat.side=THREE.DoubleSide;
  const walls=new THREE.Mesh(geom,cliffMat);walls.receiveShadow=true;walls.castShadow=true;this.group.add(walls);
  // Individual weathered limestone boulders with fissures; pooled instanced meshes to preserve framerate.
  const geo=new THREE.DodecahedronGeometry(1,1),stone=new THREE.MeshStandardMaterial({color:0xb3a69a,map:M.cliff.map,normalMap:M.cliff.normalMap,normalScale:new THREE.Vector2(.65,.65),roughness:1,flatShading:true});const count=205;
  const inst=new THREE.InstancedMesh(geo,stone,count),dummy=new THREE.Object3D(),c=new THREE.Color();
  for(let i=0;i<count;i++){const a=rnd(0,2*PI),r=rnd(65,83),x=Math.cos(a)*r,z=Math.sin(a)*r,y=rnd(-4,3.8);
   dummy.position.set(x,y,z);dummy.rotation.set(rnd(0,3),rnd(0,PI*2),rnd(0,3));dummy.scale.set(rnd(.8,3.6),rnd(.7,3.2),rnd(.9,4.2));dummy.updateMatrix();inst.setMatrixAt(i,dummy.matrix);c.setHSL(.105,rnd(.035,.10),rnd(.26,.46));inst.setColorAt(i,c);}
  inst.castShadow=true;inst.receiveShadow=true;inst.instanceMatrix.needsUpdate=true;this.group.add(inst);
  // Thin breaking-water belts and gentle sunlit foam on the reef line.
  const foamMaterial=new THREE.MeshBasicMaterial({color:0xc4d4cc,transparent:true,opacity:.22,side:THREE.DoubleSide,depthWrite:false});
  for(let i=0;i<32;i++){const a=i*PI*2/32,r=rnd(73,78);const o=mesh(new THREE.RingGeometry(r,r+1.1,128,1,a,PI*2/35),foamMaterial,this.group,0,.27,0,false);o.rotation.x=-PI/2;}
 }
 buildKeepersQuarters(){
  // Ottoman-era whitewashed keepers' quarters with terracotta roofs and modest dock stores.
  const sites=[[-29,-4,10,7,6],[-23,-24,12,7,7],[-3,-26,10,6,5],[-35,-18,9,5,5],[4,-39,11,5.5,7.5]];
  for(let i=0;i<sites.length;i++){
   const [x,z,w,h,d]=sites[i],g=new THREE.Group();g.position.set(x,terrainHeight(x,z)+.1,z);g.rotation.y=(i%3-.9)*.29;this.group.add(g);
   box(g,0,h*.5,0,w,h,d,M.plaster);const walls=box(g,0,h*.45,0,w+.02,h*.86,d+.02,M.plaster);
   const left=new THREE.Mesh(new THREE.PlaneGeometry(w*1.13,d*.77),M.roof);left.rotation.x=-.58;left.position.set(0,h+1.15,-d*.24);g.add(left);
   const right=new THREE.Mesh(new THREE.PlaneGeometry(w*1.13,d*.77),M.roof);right.rotation.x=.58;right.position.set(0,h+1.15,d*.24);g.add(right);
   // Ridge cap and wooden lintels.
   box(g,0,h+1.95,0,w*1.12,.15,.25,M.roof);
   box(g,0,1.75,d/2+.07,1.5,3.2,.15,M.woodDark);
   for(const bx of [-w*.26,w*.26]){box(g,bx,h*.67,d/2+.11,.9,1.3,.18,M.woodDark);box(g,bx,h*.67,d/2+.22,.48,1.02,.08,M.metal);}
   cyl(g,w*.24,h+2.08,-d*.16,.42,.42,1.4,M.brick,8);
  }
  // Distinct rusted signal brazier near the stair landing.
  const x=DATA.world.lighthouse[0]+7.4,z=DATA.world.lighthouse[1]+7.2,y=terrainHeight(x,z);
  cyl(this.group,x,y+.8,z,.8,.42,1.6,M.bronze,9);
  this.signalFire=new THREE.PointLight(0xffa44e,3,19);this.signalFire.position.set(x,y+2,z);this.group.add(this.signalFire);
 }
 buildLighthouse(){
  // The exterior tower is a real, locally loaded .glb asset (16,680 modeled triangles).
  // The small silhouette is only used if loading fails or while the file arrives.
  const l=new THREE.Group(),[x,z]=DATA.world.lighthouse;
  l.position.set(x,terrainHeight(x,z),z);
  this.lighthouse=l;this.group.add(l);this.towerBase=l.position.y;
  this.towerFallback=new THREE.Group();l.add(this.towerFallback);
  cyl(this.towerFallback,0,12.4,0,3.0,5.1,21.8,M.stone,32);
  cyl(this.towerFallback,0,23.1,0,4.1,4.1,.65,M.stoneAlt,32);
  cyl(this.towerFallback,0,25.4,0,2.45,2.45,3.05,M.metal,12);
  const fallbackRoof=mesh(new THREE.ConeGeometry(3.1,2.1,16),M.roof,this.towerFallback,0,28,0);
  this.proReady=false;this.lighthouseShell=null;
  const limestone=mat(0xffffff,1),trim=mat(0xf5f0e5,.88),weather=mat(0xc6bdaf,1),mortar=mat(0xffffff,1);
  const agedCopper=mat(0xffffff,.75,.24);
  const apply=(material,name,x=1,y=1,strength=.5)=>{
    const root='./assets/textures/pro_'+name;
    const tx=new THREE.TextureLoader();
    function load(suffix,srgb){const t=tx.load(root+'_'+suffix);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(x,y);t.anisotropy=8;if(srgb)t.colorSpace=THREE.SRGBColorSpace;return t;}
    material.map=load('albedo.jpg',true);material.normalMap=load('normal.png',false);
    material.roughnessMap=load('roughness.jpg',false);material.normalScale.set(strength,strength);material.needsUpdate=true;
  };
  apply(limestone,'limestone',3,5,.68);apply(trim,'limestone',1.6,1.8,.38);
  apply(weather,'rock',2.5,4,.68);apply(mortar,'mortar',3,5,.42);
  apply(agedCopper,'copper',2,2,.38);
  const glass=new THREE.MeshPhysicalMaterial({color:0xbed4c5,metalness:.05,roughness:.12,transmission:.20,transparent:true,opacity:.40,side:THREE.DoubleSide,depthWrite:false});
  const metals={
    limestone,trim,limestone_weather:weather,mortar,wood:M.woodDark,
    iron:M.metal,window:new THREE.MeshStandardMaterial({color:0x12191c,roughness:.45}),
    copper:agedCopper,glass,brass:M.bronze,
    light:new THREE.MeshBasicMaterial({color:0xffcc78,transparent:true,opacity:.45,depthWrite:false})
  };
  loadStaticGLB('./assets/models/FENER_1565_DETAYLI.glb',metals).then(model=>{
    // Keep gameplay positions identical, so old saved games still work.
    this.lighthouseShell=model;l.add(model);
    this.towerFallback.visible=false;this.proReady=true;
    console.info('[SON NÖBET] Ayrı GLB fener modeli ve PBR dokuları yüklendi.');
  }).catch(error=>{
    console.warn('[SON NÖBET] GLB yüklenemedi; basit yedek model devrede.',error);
    this.proReady=false;
  });
  this.lantern=ball(l,0,25.4,0,1.0,.8,1.0,new THREE.MeshBasicMaterial({color:0xffe7b2,transparent:true,opacity:.7,blending:THREE.AdditiveBlending,depthWrite:false}));
  this.lanternLight=new THREE.PointLight(0xffc57d,38,83,1.6);this.lanternLight.position.set(0,25.4,0);l.add(this.lanternLight);
  this.beamPivot=new THREE.Group();this.beamPivot.position.set(0,25.4,0);l.add(this.beamPivot);
  const beamMaterial=new THREE.MeshBasicMaterial({color:0xffe3a0,transparent:true,opacity:.09,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending});
  const beam=mesh(new THREE.CylinderGeometry(21,0,105,20,1,true),beamMaterial,this.beamPivot,52,0,0,false);beam.rotation.z=-PI/2;
  // Pigeon hut remains a separate interactive model with independent material.
  const house=box(l,-10,3.2,-1,4.5,5,3.8,M.woodLight);
  const hroof=mesh(new THREE.ConeGeometry(4.2,3,4),M.roof,l,-10,7.1,-1);hroof.rotation.y=PI/4;
  this.pigeonPerch=V(x-10,this.towerBase+8,z-1);
 }
 buildTowerStairs(){
  // No automatic rotation, no automatic ascension. 8 inside switchback flights.
  // W/S move the camera; the mouse alone controls the view orientation.
  const [lx,lz]=DATA.world.lighthouse;
  this.stairStart=V(lx-2.25,this.towerBase+1.75,lz+1.4);
  this.stairInterior=new THREE.Group();this.lighthouse.add(this.stairInterior);
  this.stairInterior.visible=false;
  const wallMat=M.stone.clone();wallMat.side=THREE.BackSide;
  const inner=mesh(new THREE.CylinderGeometry(4.02,4.78,22.9,40,1,true),wallMat,this.stairInterior,0,11.5,0,false);
  const floorMat=M.stoneAlt,wood=M.woodDark,rail=M.metal;
  for(let i=0;i<8;i++){
    const y0=1.15+i*2.72;
    const z=i%2===0?1.4:-1.4;
    for(let j=0;j<14;j++){
      const t=j/14,x=(i%2===0?-2.45:2.45)+(i%2===0?4.9:-4.9)*t;
      const y=y0+t*2.67;
      const step=box(this.stairInterior,x,y,z,.53,.21,1.40,floorMat,false);
      // Slim timber inner handrail, does not block corridor.
      if(j%3===0)rod(this.stairInterior,V(x,y+.1,z-1.02),V(x,y+1.00,z-1.02),.028,rail);
    }
    // Flat turning landing at either end.
    const turnX=i%2===0?2.30:-2.30;
    box(this.stairInterior,turnX,y0+2.71,0,1.3,.26,4.2,floorMat,false);
    rod(this.stairInterior,V(turnX,y0+3.0,-1.72),V(turnX,y0+3.0,1.72),.055,wood);
  }
  // Entrance lamp; player may look in any direction instead of being spun on a helix.
  const lamp=new THREE.PointLight(0xffba72,2.5,16);
  lamp.position.set(-2.4,3.8,1.4);this.stairInterior.add(lamp);
 }
 stairPoint(t){
  const [lx,lz]=DATA.world.lighthouse;
  const u=clamp(t,0,1)*8,i=Math.min(7,Math.floor(u)),f=Math.min(1,u-i);
  const fFlight=Math.min(1,f/.86),even=i%2===0;
  const x=(even?-2.40:2.40)+(even?4.8:-4.8)*fFlight;
  const startZ=even?1.4:-1.4,nextZ=-startZ;
  const z=f<=.86?startZ:lerp(startZ,nextZ,(f-.86)/.14);
  return V(lx+x,this.towerBase+1.75+21.76*t,lz+z);
 }
 setInterior(on){
  if(this.stairInterior)this.stairInterior.visible=!!on;
  if(this.lighthouseShell)this.lighthouseShell.visible=!on;
  if(this.towerFallback)this.towerFallback.visible=!on&&!this.proReady;
 }

 buildPier(){this.pier=new THREE.Group();this.group.add(this.pier);const x=21,z=58;for(let i=0;i<10;i++){const zi=z+i*2.2;box(this.pier,x,Math.max(1.35,terrainHeight(x,zi)+.45),zi,10,.5,2.1,M.woodLight);if(i%2===0){for(const dx of [-4.2,4.2])cyl(this.pier,x+dx,-.4,zi,.32,.35,3.5,M.woodDark,6);}}
 for(let i=0;i<3;i++){const zi=46+i*4;box(this.pier,20,terrainHeight(20,zi)+.35,zi,4,1.8,2,M.woodLight);}
 this.oilDepot=new THREE.Group();this.oilDepot.position.set(...[DATA.world.oilDepot[0],terrainHeight(...DATA.world.oilDepot),DATA.world.oilDepot[1]]);this.group.add(this.oilDepot);for(let i=0;i<4;i++){const barrel=cyl(this.oilDepot,(i%2)*1.6,1,(i>>1)*1.4,.66,.78,2.1,M.woodDark,10);for(const yy of [.2,1.8])cyl(this.oilDepot,(i%2)*1.6,yy,(i>>1)*1.4,.8,.8,.12,M.metal,10);}this.oilGlow=new THREE.PointLight(0xe6b46f,1.0,11);this.oilGlow.position.y=3;this.oilDepot.add(this.oilGlow);}
 buildVegetation(){const o=this.group;for(let i=0;i<100;i++){const a=rnd(0,PI*2),r=rnd(16,66),x=Math.cos(a)*r,z=Math.sin(a)*r,y=terrainHeight(x,z);if(Math.hypot(x+15,z+8)<13||Math.hypot(x-20,z-43)<12)continue;if(i%6===0){const stone=ball(o,x,y+.2,z,rnd(.8,2),rnd(.35,.9),rnd(.9,2.4),i%2?M.stoneAlt:M.stoneShadow);stone.rotation.y=rnd(0,6);}else{const shrub=new THREE.Group();shrub.position.set(x,y,z);o.add(shrub);cyl(shrub,0,.35,0,.04,.06,.7,M.woodDark,5);for(let k=0;k<3;k++){const c=ball(shrub,rnd(-.33,.33),rnd(.3,.67),rnd(-.4,.4),rnd(.25,.7),rnd(.2,.45),rnd(.25,.7),M.grass);}}}}
 buildClouds(){const cm=new THREE.MeshBasicMaterial({color:0xe0d4c1,transparent:true,opacity:.44,depthWrite:false});for(let i=0;i<12;i++){const c=new THREE.Group();const a=i*PI*2/12,d=rnd(150,330);c.position.set(Math.cos(a)*d,rnd(95,145),Math.sin(a)*d);this.group.add(c);for(let j=0;j<5;j++)ball(c,j*11-22,rnd(-2,4),rnd(-7,7),rnd(14,29),rnd(3,7),rnd(8,16),cm);this.clouds.push(c);}}
 buildRain(){const geom=new THREE.BufferGeometry(),points=[];for(let i=0;i<230;i++)points.push(rnd(-125,125),rnd(5,105),rnd(-125,125));geom.setAttribute('position',new THREE.Float32BufferAttribute(points,3));const pm=new THREE.PointsMaterial({color:0xd9e6e8,size:.26,transparent:true,opacity:.45,depthWrite:false});this.rainMesh=new THREE.Points(geom,pm);this.group.add(this.rainMesh);}
 buildGulls(){for(let i=0;i<11;i++){const b=new THREE.Group(),wingMat=new THREE.MeshBasicMaterial({color:i%3?0xe6e6db:0xa3a5a0,side:THREE.DoubleSide});for(const s of [-1,1]){const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute([0,0,0,s*1.15,.22,-.18,s*1.7,.0,.16],3));geo.setIndex([0,1,2]);const wing=new THREE.Mesh(geo,wingMat);b.add(wing);if(s===1)b.userData.rightWing=wing;else b.userData.leftWing=wing;}ball(b,0,0,0,.32,.12,.45,M.white);this.scene.add(b);this.gulls.push(b);}}
 makeWeaponViews(){this.viewGroup=new THREE.Group();this.camera.add(this.viewGroup);this.weaponModels=[];
 const gun=new THREE.Group();const stock=box(gun,0,-.05,0,.16,.19,1.3,M.wood);stock.rotation.x=.05;const barrel=cyl(gun,0,.075,-.75,.065,.08,1.35,M.metal,8);barrel.rotation.x=PI/2;box(gun,0,.17,-.39,.26,.08,.55,M.bronze);box(gun,0,-.14,.45,.24,.3,.3,M.woodDark);this.weaponModels.push(gun);
 const bow=new THREE.Group();const arc=new THREE.Group();bow.add(arc);for(let i=0;i<8;i++){const y=lerp(-.72,.72,i/7);const nx=Math.sin((i/7)*PI)*.24;const p=ball(arc,nx,y,0,.075,.16,.06,M.wood);p.rotation.z=.08;}rod(arc,V(0,-.72,0),V(.03,.72,0),.008,M.rope);rod(bow,V(-.02,-.06,-.05),V(-.02,-.06,-1.4),.022,M.woodLight);this.weaponModels.push(bow);
 const swivel=new THREE.Group();const thick=cyl(swivel,0,.04,-.5,.17,.3,1.4,M.bronze,12);thick.rotation.x=PI/2;box(swivel,0,-.35,.0,.55,.32,.6,M.wood);box(swivel,0,.02,-1.1,.4,.4,.3,M.metal);this.weaponModels.push(swivel);
 for(let i=0;i<this.weaponModels.length;i++){const w=this.weaponModels[i];this.viewGroup.add(w);w.position.set(.53,-.56,-.89);w.rotation.set(-.10,.12,-.08);w.visible=i===0;}
 }
 loadShipModels(){
   // Three.js groups are cloned from two separately authored static .glb ship meshes.
   this.shipGLBs={};
   const shipMaterials={hull:M.wood,hull_dark:M.woodDark,deck:M.woodLight,canvas:M.canvas,
      canvas_red:new THREE.MeshStandardMaterial({color:0xa24b38,map:M.canvas.map,normalMap:M.canvas.normalMap,side:THREE.DoubleSide,roughness:1}),
      rope:M.rope,iron:M.metal,brass:M.bronze};
   for(const [key,url] of Object.entries({galley:'./assets/models/KADIRGA_1565.glb',siege:'./assets/models/KUSATMA_KALYONU_1565.glb'})){
     loadStaticGLB(url,shipMaterials).then(g=>{
       this.shipGLBs[key]=g;
       console.info('[SON NÖBET] Ayrı GLB gemi modeli:',key);
     }).catch(err=>console.warn('Gemi modelinde prosedürel yedek kullanılıyor:',key,err));
   }
 }
 makeAuthoredShip(kind,scale){
   const isHeavy=['siege','bombard','brig'].includes(kind);
   const proto=this.shipGLBs?.[isHeavy?'siege':'galley'];
   if(!proto)return null;
   const original={galley:10.7,cutter:7.6,corsair:12.2,smuggler:5.6,brig:14.6,bombard:14.6,siege:18.5}[kind]||10;
   const base=isHeavy?19:13;
   const factor=original*scale*.67/base;
   const root=new THREE.Group(),hull=proto.clone(true);
   hull.scale.setScalar(factor);
   root.add(hull);root.userData.hull=hull;
   root.userData.sharedAsset=true; // pooled GLB BufferGeometry: do not dispose on enemy death
   return root;
 }
 makeShip(kind,scale){
   if(kind!=='skiff'&&kind!=='fireship') {const authored=this.makeAuthoredShip(kind,scale);if(authored)return authored;}
   const root=new THREE.Group(),hull=new THREE.Group();root.add(hull);const cfg=DATA.ENEMIES[kind]||DATA.ENEMIES.galley;
   const small=['skiff','smuggler','fireship'].includes(kind),lateen=['cutter','galley','corsair'].includes(kind),heavy=['brig','siege','bombard'].includes(kind);
   const length=(small?5.6:kind==='cutter'?7.6:kind==='galley'?10.7:kind==='corsair'?12.2:kind==='siege'?18.5:14.6)*scale*.67;
   const width=(small?2.1:kind==='galley'?2.85:3.25)*scale*.65;
   const wood=this.shipMaterials[kind]||(this.shipMaterials[kind]=new THREE.MeshStandardMaterial({color:new THREE.Color(cfg.color||0x765a48).lerp(new THREE.Color(0xffffff),.48),roughness:.91,map:M.wood.map,normalMap:M.wood.normalMap,normalScale:new THREE.Vector2(.40,.40),side:THREE.DoubleSide}));
   const edges=[[-.52,.07],[-.39,.75],[-.14,1],[.18,.96],[.4,.70],[.55,.04]],vertices=[],uvs=[],indexes=[];
   for(let i=0;i<edges.length;i++){const [z,fac]=edges[i];for(const side of [-1,1]){vertices.push(side*width*fac,.15,z*length);uvs.push(side===1?1:0,(z+.55)*3);vertices.push(side*width*.58,-1.8*scale*.56,z*length);uvs.push(side===1?1:0,(z+.55)*3+.4);}}
   for(let i=0;i<edges.length-1;i++){const b=i*4,n=b+4;for(const side of [0,2])indexes.push(b+side,n+side,b+side+1,b+side+1,n+side,n+side+1);indexes.push(b+1,n+1,b+3,b+3,n+1,n+3);}
   const gg=new THREE.BufferGeometry();gg.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));gg.setAttribute('uv',new THREE.Float32BufferAttribute(uvs,2));gg.setIndex(indexes);gg.computeVertexNormals();mesh(gg,wood,hull);
   box(hull,0,.18,0,width*1.6,.15,length*.76,M.woodLight); // deck
   for(const side of [-1,1]){box(hull,side*width*.77,.7,0,.12,.72,length*.70,M.woodDark);
     for(let j=-3;j<=3;j++){const zz=j*length*.09;box(hull,side*width*.77,1.14,zz,.20,.18,.23,kind==='corsair'?M.red:M.woodLight);}}
   // Low stern gallery; historic-looking raised rear castle on larger ships.
   if(!small){box(hull,0,1.1,length*.27,width*1.22,1.25,length*.25,wood);box(hull,0,1.88,length*.29,width*1.12,.22,length*.29,M.woodLight);
    if(heavy)for(let side of [-1,1])for(let j=0;j<3;j++)ball(hull,side*width*.79,.68,(j-1)*length*.13,.18,.16,.2,M.black);}
   const masts=small?1:kind==='siege'?3:heavy?2:kind==='corsair'?2:1;
   for(let j=0;j<masts;j++){
     const zz=masts===1?0:(masts===3?(j-1)*.26:(j===0?-.20:.27))*length,ht=(small?4.1:heavy?11.6:8.8)*scale*.72*(j===1?.78:1);
     const mast=cyl(hull,0,ht*.52,zz,.085*scale,.145*scale,ht,M.woodDark,9);
     if(lateen||kind==='cutter'){
       const sailW=width*2.4,upper=ht*.84,lower=ht*.21,pa=V(-sailW*.46,upper,zz),pb=V(sailW*.85,upper*.93,zz),pc=V(-sailW*.67,lower,zz+.75*scale);
       const sv=new Float32Array([...pa.toArray(),...pb.toArray(),...pc.toArray(), 0,ht*.55,zz+.75*scale]);const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(sv,3));geo.setAttribute('uv',new THREE.Float32BufferAttribute([0,1,1,1,0,0,.55,.45],2));geo.setIndex([0,2,3,0,3,1]);geo.computeVertexNormals();const sail=mesh(geo,j%2?M.canvas2:M.canvas,hull);sail.material.side=THREE.DoubleSide;
       rod(hull,pa,pb,.065*scale,M.woodLight);rod(hull,pa,V(0,.65,zz-length*.18),.015,M.rope);
     }else{
       const span=width*(small?1.15:1.40),hi=ht*.81,lo=ht*.26;
       // Curved sail surface: physically-shaped mesh with belly instead of a flat quad.
       const verts=[],idx=[],uv=[];const rows=6,cols=8;
       for(let u=0;u<=rows;u++)for(let v=0;v<=cols;v++){let fx=v/cols*2-1,fy=u/rows;verts.push(fx*span*(1-fy*.13),lerp(lo,hi,fy),zz+Math.sin(v/cols*PI)*Math.sin(fy*PI)*.60*scale);uv.push(v/cols,fy);if(u<rows&&v<cols){const k=u*(cols+1)+v;idx.push(k,k+1,k+cols+1,k+1,k+cols+2,k+cols+1);}}
       const sailG=new THREE.BufferGeometry();sailG.setAttribute('position',new THREE.Float32BufferAttribute(verts,3));sailG.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));sailG.setIndex(idx);sailG.computeVertexNormals();const sail=mesh(sailG,j?M.canvas2:M.canvas,hull);sail.material.side=THREE.DoubleSide;
       for(const y of [hi,lo])rod(hull,V(-span,y,zz),V(span,y,zz),.065*scale,M.woodDark);
     }
     if(heavy)for(const side of [-1,1])rod(hull,V(0,ht*.85,zz),V(side*width*.85,.5,zz+length*.31),.018,M.rope);
     // Canvas seam ropes and pennant lines enhance near-field silhouettes.
     if(!small && j===0)for(const side of [-1,1])rod(hull,V(0,ht*.96,zz),V(side*width*1.05,.67,zz-length*.35),.014,M.rope);
   }
   if(kind==='skiff'||kind==='galley'||kind==='smuggler'){
     const rowCount=small?3:7;
     for(let i=0;i<rowCount;i++)for(const side of [-1,1]){const z=lerp(-length*.30,length*.28,i/Math.max(1,rowCount-1));const o=rod(hull,V(side*width*.7,.22,z),V(side*width*1.60,-.25,z+1.2),.045*scale,M.woodLight);o.castShadow=false;}
   }
   // Separate flags distinguish ships even at distance.
   const flagColor=kind==='corsair'||kind==='fireship'?M.red:kind==='siege'?M.black:kind==='cutter'?M.canvas:M.woodDark;
   const flag=box(hull,.27,scale*4.55,-length*.05,scale*.58,scale*.40,.035,flagColor);flag.rotation.y=.3;
   if(heavy){for(const side of [-1,1])for(let k=0;k<3;k++){const z=(k-1)*length*.16;const gun=rod(hull,V(side*width*.79,.9,z),V(side*(width*.79+.70*scale),.90,z),.10*scale,M.metal);gun.castShadow=false;} }
   if(kind==='galley'||kind==='corsair'){const sp=rod(hull,V(0,.45,-length*.42),V(0,.5,-length*.80),.065*scale,M.woodLight);sp.castShadow=true;}
   if(kind==='fireship'){
     const flameGroup=new THREE.Group();hull.add(flameGroup);flameGroup.position.set(0,1.3,0);
     for(let i=0;i<4;i++){const flame=mesh(new THREE.ConeGeometry(.35*scale,1.6*scale,6),new THREE.MeshBasicMaterial({color:i%2?0xff631b:0xffc653,transparent:true,opacity:.8}),flameGroup,(i-1.5)*.58,0,i*.52,false);}
     root.userData.flames=flameGroup;
   }
   if(kind==='bombard'||kind==='siege'){
     for(let side of [-1,1])for(let j=-1;j<=1;j++){const cannon=cyl(hull,side*width*.81,.82,j*length*.15,.16,.22,1.45*scale,M.metal,8);cannon.rotation.z=PI/2;}
   }
   // A subtle foam wake travels with the ship.
   const foam=new THREE.MeshBasicMaterial({color:0xb3d0ce,transparent:true,opacity:.24,side:THREE.DoubleSide,depthWrite:false});
   const wake=new THREE.Mesh(new THREE.PlaneGeometry(width*2.4,length*.55),foam);wake.rotation.x=-PI/2;wake.position.set(0,-.10,length*.62);hull.add(wake);
   root.userData.hull=hull;root.userData.length=length;return root;
 }
 wreckMerchant(){if(this.wrecks.length>=3)return;const reef=this.reefs[Math.floor(Math.random()*this.reefs.length)];if(!reef)return;const wreck=this.makeShip('galley',.82);wreck.position.set(reef.x,0,reef.z);wreck.rotation.set(.09,rnd(0,PI*2),rnd(.3,.75));this.scene.add(wreck);this.wrecks.push(wreck);}
 makeRaider(kind='raider'){const root=new THREE.Group();const legs=[];for(const dx of [-.24,.24])legs.push(box(root,dx,.42,0,.24,.85,.3,M.woodDark));const torso=box(root,0,1.35,0,.76,1.1,.42,kind==='sapper'?M.woodDark:kind==='marksman'?M.canvas2:M.red);const head=ball(root,0,2.15,0,.31,.35,.31,mat(0xb59878));cyl(root,0,2.52,0,.36,.29,.22,M.woodDark,8);rod(root,V(.49,1.5,0),V(.75,.45,.15),.07,M.metal);if(kind==='sapper')box(root,-.7,1.2,0,.65,.62,.45,M.woodDark);if(kind==='marksman'){const musk=rod(root,V(.3,1.6,-.4),V(.3,1.3,-1.6),.065,M.woodDark);root.userData.marksman=true;}root.userData.legs=legs;return root;}
 makeBuilding(id,ghost=false){const cfg=DATA.BUILDINGS.find(b=>b.id===id);const group=new THREE.Group(),g=group,m=ghost?new THREE.MeshBasicMaterial({color:0x9ad5ab,transparent:true,opacity:.45,depthWrite:false}):M.stoneAlt,wood=ghost?m:M.woodLight,metal=ghost?m:M.bronze;
 switch(id){case'battery':box(g,0,.75,0,6,1.5,4,M.stone);cyl(g,0,2.05,0,.84,1.03,1.3,wood,10);{const p=cyl(g,0,2.2,-1.55,.31,.47,4.8,metal,10);p.rotation.x=PI/2;}break;
 case'wall':for(let i=-2;i<=2;i++){box(g,i*1.5,1.75,0,1.58,3.3,1.6,m);if(i%2===0)box(g,i*1.5,3.75,0,1.45,.8,1.9,m);}break;
 case'watch':for(const sx of [-2,2])for(const sz of [-2,2])cyl(g,sx,3,sz,.26,.35,6.3,wood,6);box(g,0,6.5,0,5.5,.55,5.5,wood);{const top=mesh(new THREE.ConeGeometry(4.3,3.4,4),wood,g,0,8.2,0);top.rotation.y=PI/4;}break;
 case'chain':for(let i=-2;i<=2;i++){cyl(g,i*2.1,1.6,0,.4,.47,3.2,wood,7);if(i<2)rod(g,V(i*2.1,2.1,0),V((i+1)*2.1,2.1,0),.19,metal);}break;
 case'fireboat':{const boat=this.makeShip('skiff',1.05);boat.position.y=2;g.add(boat);for(let i=0;i<3;i++)cyl(g,(i-1)*.5,3.2,-1,.5,.6,1.15,M.woodDark,8);}break;}
 if(ghost)group.traverse(o=>{if(o.isMesh)o.material=m;});return group;}
 update(dt,time,game){this.clock=time;this.seaUniforms.uTime.value=time;this.sky.material.uniforms.uTime.value=time;
   const day=(game?game.level.id-1:0),cycle=clamp((game?game.elapsed:0)/350,0,1);const angle=lerp(.85,.12,cycle)+(day?-.13:0);this.sun.position.set(-130*Math.cos(cycle),150*Math.sin(angle)+26,110);this.sun.intensity=lerp(3.15,1.45,cycle);this.ambient.intensity=lerp(1.65,1.05,cycle);this.sun.color.set(cycle>.5?0xffb48e:0xffdbac);this.scene.fog.density=day?.0035+.0011*Math.sin(time*.027):.00155+.00065*Math.sin(time*.02);
   this.sky.material.uniforms.uSun.value.copy(this.sun.position).normalize();this.seaUniforms.uSun.value.copy(this.sun.position).normalize();
   const lampOn=!game||game.oil>0;this.lanternLight.intensity=lampOn?34+Math.sin(time*4)*3:0;this.lantern.material.opacity=lampOn?1:.08;this.beamPivot.visible=lampOn;this.beamPivot.rotation.y=time*.17;if(this.signalFire)this.signalFire.intensity=2.1+.6*Math.sin(time*9);
   for(let i=0;i<this.gulls.length;i++){const g=this.gulls[i],ang=time*.17+i*PI*2/11;g.position.set(Math.cos(ang+i)* (85+i*6),rndGullHeight(i,time),Math.sin(ang+i)*(85+i*5));g.rotation.y=-ang+PI/2;g.userData.leftWing.rotation.z=Math.sin(time*8+i)*.34;g.userData.rightWing.rotation.z=-Math.sin(time*8+i)*.34;}
   for(const c of this.clouds)c.position.x+=dt*.44;if(this.clouds[0]?.position.x>470)this.clouds.forEach(c=>c.position.x-=40);
   this.rainMesh.visible=day===1 || (game&&game.elapsed>180&&game.level.id===1);if(this.rainMesh.visible){const ps=this.rainMesh.geometry.attributes.position;for(let i=0;i<ps.count;i++){let y=ps.getY(i)-dt*39;if(y<0)y=110;ps.setY(i,y)}ps.needsUpdate=true;}
   for(const w of this.weaponModels)w.visible=false;if(game&&game.state==='play'){const w=this.weaponModels[game.weaponIndex];w.visible=true;const bob=Math.sin(time*(game.player.running?12:7))*.014*(game.player.moving?1:0);w.position.set(.55,-.54+bob,-.89+game.weaponRecoil*.14);w.rotation.x=-.1+game.weaponRecoil*.21;this.camera.fov=lerp(this.camera.fov,game.aim?57:75,.15);this.camera.updateProjectionMatrix();}
 }
 render(){this.renderer.render(this.scene,this.camera)}
}
function rndGullHeight(i,t){return 23+i*2+Math.sin(t*.8+i)*3;}
export { World };
