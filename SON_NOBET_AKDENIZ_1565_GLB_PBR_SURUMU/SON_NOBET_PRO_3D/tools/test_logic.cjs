const fs=require('fs'),assert=require('node:assert/strict'),path=require('path');
const root=path.resolve(__dirname,'..');
const s=fs.readFileSync(path.join(root,'src/config.js'),'utf8');
const declaration=s.slice(s.indexOf('export const DATA='),s.lastIndexOf(';')+1).replace('export const DATA=','const DATA=');
const DATA=Function(declaration+'; return DATA;')();
assert.equal(DATA.LEVELS.length,2);assert.equal(Object.keys(DATA.ENEMIES).length,12);
for(const lev of DATA.LEVELS){
 let total=0,enemy=0;
 for(const wave of lev.waves){total+=wave.prep+wave.duration;let n=wave.ships.reduce((n,[type,count])=>{assert(DATA.ENEMIES[type],type);return n+count;},0);assert(3+wave.duration/wave.interval>=n,`Saldırı sıklığı yetersiz: ${lev.id}/${wave.name}`);enemy+=n;}
 assert(total>290&&total<350);console.log(`Bölüm ${lev.id}: ${total} saniye, ${enemy} gemi planlandı.`)
}
const game=fs.readFileSync(path.join(root,'src/game.js'),'utf8');
const st=game.indexOf(' updateMovement(dt){'),end=game.indexOf(' startWave(){',st);
assert(st>-1&&end>st);
const body=game.slice(st+' updateMovement(dt){'.length,end).replace(/\}\s*$/,'');
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));const PI=Math.PI;
const th=(x,z)=>{const r=Math.hypot(x,z),jag=.75*Math.sin(x*.16+z*.07)+.48*Math.sin(z*.29-x*.14);const plateau=9.5+2.6*(1-clamp(r/67,0,1))+jag*.35;const shore=clamp((r-55)/20,0,1);return plateau+(-1.8-plateau)*(shore*shore*(3-2*shore));};
const movement=Function('PI','clamp','terrainHeight','DATA','return function(dt){'+body+'}')(PI,clamp,th,DATA);
const [lx,lz]=DATA.world.lighthouse,base=th(lx,lz);
const fake={
 player:{x:lx-2.4,z:lz+1.4,y:base+1.75,vy:0,grounded:true,running:false,moving:false,tower:'stairs',towerT:0},
 keys:new Set(['KeyW']),yaw:1.77,pitch:-.12,carriedOil:false,weaponRecoil:0,
 world:{towerBase:base,stairPoint(t){const u=clamp(t,0,1)*8,i=Math.min(7,Math.floor(u)),f=Math.min(1,u-i);
 const fFlight=Math.min(1,f/.86),even=i%2===0,x=(even?-2.40:2.40)+(even?4.8:-4.8)*fFlight;
 const startZ=even?1.4:-1.4,nextZ=-startZ,z=f<=.86?startZ:startZ+(nextZ-startZ)*(f-.86)/.14;
 return {x:lx+x,y:base+1.75+21.76*t,z:lz+z};},
 setInterior(){},camera:{position:{set(){}},rotation:{set(){},order:'YXZ'}}},say(){},score:0
};
for(let i=0;i<1100;i++)movement.call(fake,1/60);
assert.equal(fake.player.tower,'top');assert(fake.player.y>30);
assert.equal(fake.yaw,1.77,'Kamera oyuncu yerine döndürülmemeli');
fake.keys.clear();fake.keys.add('KeyD');for(let i=0;i<120;i++)movement.call(fake,1/60);
const d=Math.hypot(fake.player.x-lx,fake.player.z-lz);assert(d>2.74&&d<3.95);
fake.player.tower='stairs';fake.player.towerT=1;fake.keys.clear();fake.keys.add('KeyS');
for(let i=0;i<1100;i++)movement.call(fake,1/60);
assert.equal(fake.player.tower,'ground');
assert.equal(fake.yaw,1.77,'İnişte de kamera serbest kalmalı');
console.log('W ile manuel tırmanış, üst platform, S ile iniş, serbest mouse yönü: BAŞARILI.');
console.log('PASS');
