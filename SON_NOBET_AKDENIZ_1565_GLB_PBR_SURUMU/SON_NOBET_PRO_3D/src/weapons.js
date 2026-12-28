/* SON NÖBET — weapons modülü. */
import { DATA } from './config.js';
import { THREE, $, clamp, lerp, rnd, PI, V, css, G, M, mat, mesh, box, cyl, ball, rod, remove3d, terrainHeight, seaH } from './core.js';
class Weapons{
 constructor(game){this.game=game;this.ammo=DATA.WEAPONS.map(w=>({clip:w.mag,reserve:w.reserve,cooldown:0,reload:0}));this.projectiles=[];}
 select(i){if(i<0||i>=3)return;this.game.weaponIndex=i;this.game.say(`${DATA.WEAPONS[i].name} kuşanıldı. ${DATA.WEAPONS[i].description}`,2.5);}
 reload(){const i=this.game.weaponIndex,cfg=DATA.WEAPONS[i],a=this.ammo[i];if(a.reload>0||a.clip===cfg.mag||a.reserve<=0)return;if(a.clip===0||a.clip<cfg.mag){a.reload=cfg.reload;this.game.audio.fx('reload');this.game.say(`${cfg.name} yeniden dolduruluyor… (${cfg.reload.toFixed(1)} sn)`,2.4);}}
 fire(){const g=this.game;if(g.state!=='play'||g.buildings.buildMode)return;const index=g.weaponIndex,cfg=DATA.WEAPONS[index],a=this.ammo[index];if(a.cooldown>0||a.reload>0)return;if(a.clip<=0){this.reload();return;}a.clip--;a.cooldown=cfg.cooldown;g.weaponRecoil=Math.min(1,g.weaponRecoil+.85);g.audio.fx(cfg.id);const flash=$('flash');flash.classList.remove('flash-now');void flash.offsetWidth;flash.classList.add('flash-now');
 const dir=V(0,0,-1).applyQuaternion(g.world.camera.quaternion).normalize();dir.x+=rnd(-cfg.spread,cfg.spread);dir.y+=rnd(-cfg.spread,cfg.spread);dir.z+=rnd(-cfg.spread,cfg.spread);dir.normalize();const orig=g.world.camera.position.clone();orig.addScaledVector(dir,1.6);let vel=dir.multiplyScalar(cfg.speed);const matl=new THREE.MeshBasicMaterial({color:cfg.color});const proj=mesh(new THREE.SphereGeometry(index===2?.19:.07,8,6),matl,g.world.scene,orig.x,orig.y,orig.z,false);this.projectiles.push({mesh:proj,pos:orig,vel,life:cfg.range/cfg.speed+1.1,cfg,idx:index});if(cfg.smoke)g.fx.puff(orig.clone(),0xb7b2aa,cfg.smoke,.14,2.3,.72);if(!a.clip&&a.reserve>0){setTimeout(()=>{if(G.game===g&&g.state==='play'&&g.weaponIndex===index)this.reload();},450);} }
 update(dt){const g=this.game;for(const [i,a] of this.ammo.entries()){if(a.cooldown>0)a.cooldown-=dt;if(a.reload>0){a.reload-=dt;if(a.reload<=0){const cfg=DATA.WEAPONS[i],refill=Math.min(cfg.mag-a.clip,a.reserve);a.clip+=refill;a.reserve-=refill;a.reload=0;}}}
 for(let i=this.projectiles.length-1;i>=0;i--){const p=this.projectiles[i],prior=p.pos.clone();p.vel.y-=p.cfg.gravity*dt;p.vel.x+=g.wind.x*p.cfg.wind*dt;p.vel.z+=g.wind.z*p.cfg.wind*dt;p.pos.addScaledVector(p.vel,dt);p.mesh.position.copy(p.pos);p.life-=dt;
 let hit=null,best=Infinity;for(const e of g.enemies.list){const center=e.mesh.position.clone().add(V(0,e.land?1.2:2.8*e.cfg.scale,0));const r=e.land?1.2:Math.max(2.5,e.cfg.scale*3.4);const seg=p.pos.clone().sub(prior),lenSq=seg.lengthSq();const t=lenSq?clamp(center.clone().sub(prior).dot(seg)/lenSq,0,1):0,closest=prior.clone().addScaledVector(seg,t),dSq=closest.distanceToSquared(center);if(dSq<(r*r)&&dSq<best){hit=e;best=dSq;}}
 if(hit){g.enemies.hit(hit,p.cfg.damage,'player');g.fx.spark(p.pos);if(p.idx===2){for(const other of [...g.enemies.list])if(other!==hit&&other.mesh.position.distanceTo(p.pos)<14)g.enemies.hit(other,p.cfg.damage*.44,'player');}remove3d(p.mesh);this.projectiles.splice(i,1);continue;}
 if(p.pos.y<=Math.max(.2,terrainHeight(p.pos.x,p.pos.z))&&Math.hypot(p.pos.x,p.pos.z)<74){g.fx.puff(p.pos.clone(),0xcac0a5,3,.12,2,.5);p.life=0;}else if(p.pos.y<=seaH(p.pos.x,p.pos.z,g.time)){g.fx.puff(p.pos.clone(),0xc2d6d5,4,.12,3,.5);p.life=0;}
 if(p.life<=0||p.pos.length()>540){remove3d(p.mesh);this.projectiles.splice(i,1);}}
 }
 refillAtDepot(){const g=this.game;if(g.coins<48){g.say('Barut, ok ve gülle ikmali için 48 akçe gerekli.',3);return;}g.coins-=48;for(let i=0;i<3;i++)this.ammo[i].reserve+=Math.ceil(DATA.WEAPONS[i].reserve*.4);g.audio.fx('build');g.say('Cephane ikmali tamamlandı (−48 akçe).',3);}
 serialize(){return this.ammo.map(a=>({...a}));}
 restore(v){if(v&&v.length===3)this.ammo=v.map(a=>({...a}));}
 clear(){for(const p of this.projectiles)remove3d(p.mesh);this.projectiles=[];}
}
export { Weapons };
