/* SON NÖBET — effects modülü. */
import { DATA } from './config.js';
import { THREE, $, clamp, lerp, rnd, PI, V, css, G, M, mat, mesh, box, cyl, ball, rod, remove3d, terrainHeight, seaH } from './core.js';
class Effects{
 constructor(world){this.world=world;this.items=[];this.count=0;}
 puff(point,color=0xc8bdb2,count=6,size=.25,speed=4,lifetime=.75){if(this.items.length>210)return;const m=new THREE.MeshBasicMaterial({color,transparent:true,opacity:.78,depthWrite:false}),geo=new THREE.SphereGeometry(1,6,4);for(let i=0;i<count;i++){const p=mesh(geo,m.clone(),this.world.scene,point.x,point.y,point.z,false);const s=size*rnd(.5,1.5);p.scale.setScalar(s);this.items.push({mesh:p,vel:V(rnd(-speed,speed),rnd(1,speed*1.4),rnd(-speed,speed)),life:lifetime*rnd(.65,1.3),max:lifetime,size:s,kind:'puff'});}}
 tracer(from,to,color=0xe8c27e,duration=.16,thick=.045){if(this.items.length>210)return;const a=from.clone(),b=to.clone();const cylinder=rod(this.world.scene,a,b,thick,new THREE.MeshBasicMaterial({color,transparent:true,opacity:.9}));this.items.push({mesh:cylinder,vel:V(),life:duration,max:duration,kind:'tracer'});}
 spark(p){this.puff(p,0xf4a14d,6,.13,7,.40);}
 update(dt){for(let i=this.items.length-1;i>=0;i--){const x=this.items[i];x.life-=dt;if(x.life<=0){remove3d(x.mesh);this.items.splice(i,1);continue;}if(x.kind==='puff'){x.mesh.position.addScaledVector(x.vel,dt);x.vel.multiplyScalar(1-dt*.7);x.mesh.scale.multiplyScalar(1+dt*.55);}x.mesh.material.opacity=clamp(x.life/x.max,0,1)*.75;}}
 clear(){for(const x of this.items)remove3d(x.mesh);this.items=[];}
}
export { Effects };
