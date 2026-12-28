/* SON NÖBET — enemies modülü. */
import { DATA } from './config.js';
import { THREE, $, clamp, lerp, rnd, PI, V, css, G, M, mat, mesh, box, cyl, ball, rod, remove3d, terrainHeight, seaH } from './core.js';
class Enemies{
 constructor(game){this.game=game;this.list=[];this.nextId=1;}
 spawn(type,opts={}){if(this.list.length>=38)return null;const cfg=DATA.ENEMIES[type];if(!cfg)return null;const a=opts.angle??rnd(-1.65,1.65),r=opts.r??rnd(122,175),x=opts.x??Math.sin(a)*r,z=opts.z??Math.cos(a)*r;const root=cfg.land?this.game.world.makeRaider(type):this.game.world.makeShip(type,cfg.scale);root.position.set(x,cfg.land?terrainHeight(x,z):seaH(x,z,this.game.time),z);this.game.world.scene.add(root);const e={id:this.nextId++,kind:type,cfg,mesh:root,x,z,hp:opts.hp??cfg.hp,maxHP:cfg.hp,speed:cfg.speed,cd:rnd(3.5,cfg.fire),active:1,land:!!cfg.land,shiver:rnd(0,10),raidersSent:false,raidAttacks:0};if(cfg.land){root.scale.setScalar(.88);e.maxHP=cfg.hp;}this.list.push(e);return e;}
 count(){return this.list.length;}
 hit(e,amount,source='player'){if(!e||e.hp<=0)return;let d=Math.round(amount);e.hp-=d;const p=e.mesh.position.clone().add(V(0,e.land?1.2:3.2*e.cfg.scale,0));this.game.fx.puff(p,0x8d8478,3,.16,2.5,.46);if(source==='player'){$('hit').classList.remove('on');void $('hit').offsetWidth;$('hit').classList.add('on');this.game.audio.fx('hit');}if(e.hp<=0){e.hp=0;this.kill(e,source);}}
 kill(e,source){const g=this.game;if(e.land)g.fx.puff(e.mesh.position.clone().add(V(0,1,0)),0x8a7457,12,.3,8,1.0);else {g.fx.puff(e.mesh.position.clone().add(V(0,2,0)),0x4b4c46,15,.54,7,1.3);g.fx.spark(e.mesh.position.clone().add(V(0,1,0)));}g.audio.fx('impact');if(source!=='impact'){g.coins+=e.cfg.reward;g.score+=e.cfg.reward*12+(source==='player'?80:25);g.kills++;}else{g.score=Math.max(0,g.score-65);g.say('Ateş gemisi kıyıya ulaştı: −65 puan!',3.5);}g.combo=Math.min(2.5,g.combo+.05);if(e.kind==='siege')g.say('Kuşatma kalyonu batırıldı! Sahil ateşi karşılık buldu.',4.5);remove3d(e.mesh);this.list=this.list.filter(a=>a!==e);}
 spawnLanding(e){if(e.raidersSent)return;e.raidersSent=true;const n=e.cfg.crew?Math.min(4,Math.ceil(e.cfg.crew/1.7)):0;for(let i=0;i<n;i++){const rr=66,ang=Math.atan2(e.x,e.z)+rnd(-.20,.20);const variant=e.cfg.role==='artillery'&&i===0?'sapper':e.cfg.role==='flanker'&&i===1?'marksman':'raider';const soldier=this.spawn(variant,{x:Math.sin(ang)*rr,z:Math.cos(ang)*rr});if(soldier)soldier.mesh.position.y=terrainHeight(soldier.x,soldier.z);}}
 retreatAll(){const count=this.list.length;for(const e of this.list)remove3d(e.mesh);this.list=[];if(count>0){this.game.score=Math.max(0,this.game.score-count*13);this.game.say(`${count} düşman, karanlık bastırırken uzaklaştı.`,4);}}
 update(dt){const g=this.game,w=g.world;for(const e of [...this.list]){if(e.hp<=0)continue;const dest=e.land?V(...[DATA.world.lighthouse[0],0,DATA.world.lighthouse[1]]):V(0,0,0);let dx=dest.x-e.x,dz=dest.z-e.z,dist=Math.hypot(dx,dz)||1;e.cd-=dt;if(e.land){if(dist>9){e.x+=dx/dist*e.speed*dt;e.z+=dz/dist*e.speed*dt;}if(dist<13&&e.cd<=0){e.cd=e.cfg.fire;e.raidAttacks++;g.applyLighthouseDamage(e.cfg.damage,e);if(Math.hypot(g.player.x-e.x,g.player.z-e.z)<12)g.hurt(3);if(e.raidAttacks>=2){remove3d(e.mesh);this.list=this.list.filter(a=>a!==e);continue;}}e.mesh.position.set(e.x,terrainHeight(e.x,e.z),e.z);e.mesh.rotation.y=Math.atan2(-dx,-dz)+PI;
 const legs=e.mesh.userData.legs;if(legs)for(let i=0;i<2;i++)legs[i].rotation.x=Math.sin(g.time*9+i*PI+e.id)*.38;
 }else{const role=e.cfg.role||'gunship',hold=role==='artillery'?112:role==='rammer'?64:role==='flanker'?88:77;
 if(dist>hold){const slow=g.buildings.chainSlowAt(e.x,e.z);const s=e.speed*.39*slow;
 const side=(role==='zigzag'||role==='flanker')?Math.sin(g.time*.46+e.shiver)*.48:0;
 e.x+=(dx/dist+dz/dist*side)*s*dt;e.z+=(dz/dist-dx/dist*side)*s*dt;
 }else{if(role==='rammer'){g.fx.puff(e.mesh.position.clone().add(V(0,2,0)),0xeb6c2f,25,.6,10,.9);g.applyLighthouseDamage(24,e);this.kill(e,'impact');continue;}const ang=Math.atan2(e.x,e.z)+dt*.004;e.x=Math.sin(ang)*dist;e.z=Math.cos(ang)*dist;if(dist<79&&!e.raidersSent && e.cfg.crew>0)this.spawnLanding(e);}
 e.mesh.rotation.y=Math.atan2(e.x,e.z)+Math.sin(g.time*.27+e.shiver)*.08;e.mesh.position.set(e.x,seaH(e.x,e.z,g.time),e.z);e.mesh.rotation.z=Math.sin(g.time*1.5+e.shiver)*.023;e.mesh.rotation.x=Math.cos(g.time*1.3+e.shiver)*.023;if(e.mesh.userData.flames){const f=e.mesh.userData.flames;f.scale.y=.84+Math.sin(g.time*9+e.shiver)*.19;f.rotation.y+=dt*.4;}
 for(const reef of w.reefs){if(Math.hypot(e.x-reef.x,e.z-reef.z)<reef.radius){e.hp-=dt*(g.level.id===2?4:2);if(e.hp<=0){this.kill(e,'environment');break;}}}if(e.hp<=0)continue;
 if(dist<(e.cfg.role==='artillery'?126:99)&&e.cd<=0){e.cd=e.cfg.fire+rnd(-1.5,1.6);g.applyLighthouseDamage(e.cfg.damage,e);const p=e.mesh.position.clone().add(V(0,2.6*e.cfg.scale,0));g.fx.puff(p,0x4e524a,8,.4,5,1.1);g.fx.tracer(p,V(DATA.world.lighthouse[0],terrainHeight(...DATA.world.lighthouse)+9,DATA.world.lighthouse[1]),0xfbbd77,.3,.12);g.audio.fx('cannon');}
 }
 }}
 serialize(){return this.list.map(e=>({id:e.id,kind:e.kind,x:e.x,z:e.z,hp:e.hp,cd:e.cd,raidersSent:e.raidersSent,raidAttacks:e.raidAttacks||0}));}
 restore(data){this.clear();for(const x of data||[]){const a=this.spawn(x.kind,{x:x.x,z:x.z,hp:x.hp});if(a){a.id=x.id;a.cd=x.cd;a.raidersSent=x.raidersSent;a.raidAttacks=x.raidAttacks||0;this.nextId=Math.max(this.nextId,x.id+1);}}}
 clear(){for(const e of this.list)remove3d(e.mesh);this.list=[];}
}
export { Enemies };
