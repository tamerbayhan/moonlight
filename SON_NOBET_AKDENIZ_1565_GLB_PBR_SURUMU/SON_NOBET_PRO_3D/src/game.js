/* SON NÖBET — game modülü. */
import { DATA } from './config.js';
import { THREE, $, clamp, lerp, rnd, PI, V, css, G, M, mat, mesh, box, cyl, ball, rod, remove3d, terrainHeight, seaH } from './core.js';
import { World } from './world.js';
import { AudioBus } from './audio.js';
import { Effects } from './effects.js';
import { Enemies } from './enemies.js';
import { Buildings } from './buildings.js';
import { Weapons } from './weapons.js';
import { SaveManager } from './save.js';
class Game{
 constructor(){this.state='menu';this.level=DATA.LEVELS[0];this.world=new World();this.audio=new AudioBus();this.fx=new Effects(this.world);this.enemies=new Enemies(this);this.buildings=new Buildings(this);this.weapons=new Weapons(this);this.canvas=$('world');this.keys=new Set();this.player={x:14,z:27,y:0,vy:0,grounded:true,running:false,moving:false,tower:'ground',towerT:0};this.yaw=PI;this.pitch=-.12;this.time=0;this.elapsed=0;this.waveIndex=0;this.phase='prep';this.phaseTime=0;this.spawnQueue=[];this.spawnTick=0;this.health=100;this.beacon=100;this.oil=66;this.carriedOil=false;this.coins=280;this.score=0;this.kills=0;this.combo=1;this.weaponIndex=0;this.weaponRecoil=0;this.wind=V(1,0,.4);this.lastSave=0;this.lastHud=0;this.oilPenaltyTick=0;this.toastDuration=0;this.aim=false;this.debugSpeed=1;this.birdState=null;this.awaitingPigeon=false;this.routeSelected='coast';this.pointerEnabled=false;this.menuCamAngle=0;this.storyOnClose=null;this.modalReturn='menu';this.tickPrev=performance.now();this.fpsTime=0;this.fpsFrames=0;this.adapted=false;this._boundLoop=t=>this.loop(t);this.bindUI();this.updateMenuInfo();this.cameraToPlayer();requestAnimationFrame(this._boundLoop);}
 bindUI(){const el=this.canvas;
   el.addEventListener('click',()=>{if(this.state==='play'&&document.pointerLockElement!==el)Promise.resolve(el.requestPointerLock?.()).catch(()=>{});});
   el.addEventListener('mousedown',event=>{if(this.state!=='play')return;if(event.button===0&&document.pointerLockElement===el){if(this.buildings.buildMode)this.buildings.place();else this.weapons.fire();}if(event.button===2&&document.pointerLockElement===el&&!this.buildings.buildMode)this.aim=true;});
   addEventListener('mouseup',ev=>{if(ev.button===2)this.aim=false;});
   el.addEventListener('contextmenu',e=>e.preventDefault());
   document.addEventListener('mousemove',e=>{if(this.state!=='play'||document.pointerLockElement!==el)return;this.yaw-=e.movementX*.0021;this.pitch=clamp(this.pitch-e.movementY*.0021,-1.45,1.3);});
   document.addEventListener('pointerlockchange',()=>{this.pointerEnabled=document.pointerLockElement===el;if(!this.pointerEnabled&&this.state==='play')this.pause();});
   document.addEventListener('keydown',e=>this.onKey(e));document.addEventListener('keyup',e=>this.keys.delete(e.code));
   addEventListener('blur',()=>{this.keys.clear();if(this.state==='play')this.pause();});
   document.addEventListener('visibilitychange',()=>{if(document.hidden){if(this.state==='play')this.pause();this.save();}});
   $('btnNew').addEventListener('click',()=>this.startLevel(1));
   $('btnContinue').addEventListener('click',()=>this.continueGame());
   $('btnScores').addEventListener('click',()=>this.openScores());
   $('btnSettings').addEventListener('click',()=>this.openSettings());
   $('btnExit').addEventListener('click',()=>{this.showDialog('OTURUM SONU','Nöbeti bırakmak üzeresin','Tarayıcılar güvenlik nedeniyle oyun içinden açılmadıkları bir sekmeyi kapatmayabilir. İstersen bu sekmeyi kapatabilirsin; mevcut kaydın saklanır.','ANA MENÜYE DÖN',()=>this.hideDialog());});
   $('dialogOk').addEventListener('click',()=>{if(this.storyOnClose){const fn=this.storyOnClose;this.storyOnClose=null;fn();}});
   $('dialogAlt').addEventListener('click',()=>{if(this.storyOnAlt){const fn=this.storyOnAlt;this.storyOnAlt=null;fn();}});
   $('helpClose').addEventListener('click',()=>this.closeHelp());
   $('settingsClose').addEventListener('click',()=>this.closeSettings());
   $('scoresClose').addEventListener('click',()=>this.closeScores());
   $('sendBird').addEventListener('click',()=>this.launchPigeon());
   $('volume').addEventListener('input',e=>{this.audio.volume=+e.target.value/100;this.audio.ensure();this.audio.apply();});
   $('muteToggle').addEventListener('change',e=>{this.audio.muted=!e.target.checked;this.audio.apply();});
   $('quality').addEventListener('change',e=>this.applyGraphics(e.target.value));
   this.renderRoutes();
 }
 onKey(e){const code=e.code;const inGame=['play','paused','story','pigeon','cinematic'].includes(this.state);if(inGame&&['Space','ArrowDown','ArrowUp','ArrowLeft','ArrowRight','F5'].includes(code))e.preventDefault();if(code==='KeyM'){this.audio.muted=!this.audio.muted;this.audio.apply();return;}if(code==='KeyH'){if(!$('helpPanel').classList.contains('hidden'))this.closeHelp();else this.openHelp();return;}if(code==='KeyP'||code==='Escape'){if(this.state==='play')this.pause();else if(this.state==='paused')this.resume();return;}
   if(code==='F5'&&this.state==='play'){this.save();this.say('Nöbet defteri kaydedildi.',2.2);return;}
   if(this.state!=='play')return;
   if(['KeyW','KeyA','KeyS','KeyD','ShiftLeft','ShiftRight','Space'].includes(code))this.keys.add(code);
   if(code==='KeyB'){this.buildings.toggle();return;}
   if(code.startsWith('Digit')){const n=Number(code.slice(-1));if(n>=1&&n<=5){if(this.buildings.buildMode)this.buildings.select(n-1);else if(n<=3)this.weapons.select(n-1);}return;}
   if(code==='KeyR'){this.weapons.reload();return;}if(code==='KeyE'){this.interact();return;}if(code==='KeyT'){const [x,z]=DATA.world.oilDepot;if(Math.hypot(this.player.x-x,this.player.z-z)<8)this.weapons.refillAtDepot();else this.say('Cephane sandıkları iskelededir.',3);return;}}
 applyGraphics(q){this.world.renderer.setPixelRatio(Math.min(devicePixelRatio,q==='low'?1:1.6));this.world.renderer.shadowMap.enabled=q!=='low';this.world.renderer.setSize(innerWidth,innerHeight);}
 cameraToPlayer(){const p=this.player;p.y=p.tower==='top'?this.world.towerBase+24.85:p.tower==='stairs'?this.world.stairPoint(p.towerT).y:terrainHeight(p.x,p.z)+1.74;this.world.camera.position.set(p.x,p.y,p.z);this.world.camera.rotation.order='YXZ';this.world.camera.rotation.set(this.pitch,this.yaw,0,'YXZ');}
 resetState(level){this.level=level;this.state='story';this.keys.clear();this.enemies.clear();this.buildings.clear();this.fx.clear();this.weapons.clear();this.weapons=new Weapons(this);this.player={x:DATA.world.spawn[0],z:DATA.world.spawn[1],y:0,vy:0,grounded:true,running:false,moving:false,tower:'ground',towerT:0};this.yaw=PI;this.pitch=-.09;this.cameraToPlayer();this.world.setInterior(false);this.health=level.startingHP;this.beacon=level.startingBeacon;this.oil=level.startingOil;this.carriedOil=false;this.coins=level.startingMoney;this.score=0;this.kills=0;this.combo=1;this.aim=false;this.weaponIndex=0;this.wind=V(level.wind[0],0,level.wind[1]);this.elapsed=0;this.waveIndex=0;this.phase='prep';this.phaseTime=0;this.spawnQueue=[];this.spawnTick=0;this.lastSave=0;this.oilPenaltyTick=0;this.weaponRecoil=0;this.birdState=null;this.awaitingPigeon=false;this.cameraToPlayer();this.updateHud();}
 startLevel(n){this.audio.ensure();const level=DATA.LEVELS.find(l=>l.id===n);if(!level)return;this.resetState(level);$('mainMenu').classList.add('hidden');$('hud').classList.remove('hidden');this.showDialog(`BÖLÜM ${level.number} · ${level.subtitle}`,level.title,level.intro,'NÖBETE BAŞLA →',()=>this.resume());this.save();}
 continueGame(){this.audio.ensure();const data=SaveManager.read();if(!data||!DATA.LEVELS.some(x=>x.id===data.level)){this.say('Kayıt bulunamadı; yeni oyun başlat.',3);return;}this.resetState(DATA.LEVELS.find(l=>l.id===data.level));this.elapsed=Number(data.elapsed)||0;this.phase=data.phase||'prep';this.phaseTime=Number(data.phaseTime)||0;this.waveIndex=clamp(data.waveIndex||0,0,2);this.spawnQueue=Array.isArray(data.spawnQueue)?data.spawnQueue:[];this.spawnTick=data.spawnTick||0;this.health=data.health??100;this.beacon=data.beacon??100;this.oil=data.oil??66;this.carriedOil=!!data.carriedOil;this.coins=data.coins??200;this.score=data.score??0;this.kills=data.kills||0;this.combo=data.combo||1;this.player={...this.player,...data.player};if(!['ground','top','stairs'].includes(this.player.tower))this.player.tower='ground';this.player.towerT=clamp(this.player.towerT||0,0,1);this.world.setInterior(this.player.tower==='stairs');this.yaw=data.yaw??PI;this.pitch=data.pitch??-.09;this.weaponIndex=clamp(data.weaponIndex||0,0,2);this.weapons.restore(data.weapons);this.buildings.restore(data.buildings);this.enemies.restore(data.enemies);this.cameraToPlayer();this.awaitingPigeon=!!data.awaitingPigeon;this.state='story';$('mainMenu').classList.add('hidden');$('hud').classList.remove('hidden');if(this.awaitingPigeon){this.showDialog('BÖLÜM SONU · HABERLEŞME',this.level.title,this.level.outro,'GÜVERCİNİ GÖNDER →',()=>this.openPigeon());}else this.showDialog('NÖBET DEFTERİ · KAYIT YÜKLENDİ',this.level.title,`Bölüm ${this.level.id}, ${this.waveIndex+1}. dalga. Fenerin durumu: ${Math.round(this.beacon)} bütünlük, ${Math.round(this.oil)} yağ.\n\nDüşmanlar hâlâ ufukta. Kaldığın yerden devam et.`,'NÖBETE DÖN →',()=>this.resume());}
 updateMenuInfo(){const cp=SaveManager.read(),scores=SaveManager.getScores();$('btnContinue').disabled=!cp;$('menuSaveInfo').textContent=cp?`Kayıt: Bölüm ${cp.level} · ${Math.max(0,Math.floor(cp.elapsed/60))} dakika · ${cp.score||0} puan`:`${scores.length} tamamlanmış nöbet kaydı · yeni oyun hazır.`;}
 showDialog(eyebrow,title,body,button,onOk,alt=null,onAlt=null){$('dialogEyebrow').textContent=eyebrow;$('dialogTitle').textContent=title;$('dialogText').textContent=body;$('dialogExtra').innerHTML='';$('dialogOk').textContent=button;$('dialogAlt').classList.toggle('hidden',!alt);if(alt)$('dialogAlt').textContent=alt;this.storyOnClose=onOk;this.storyOnAlt=onAlt;$('dialog').classList.remove('hidden');this.unlock();}
 hideDialog(){$('dialog').classList.add('hidden');this.storyOnClose=null;this.storyOnAlt=null;}
 unlock(){if(document.pointerLockElement)this.canvas.ownerDocument.exitPointerLock?.();}
 lock(){Promise.resolve(this.canvas.requestPointerLock?.()).catch(()=>{});}
 resume(){this.hideDialog();this.state='play';this.keys.clear();this.audio.ensure();this.lock();}
 pause(){if(this.state!=='play')return;this.state='paused';this.unlock();this.save();this.showDialog('NÖBET DEFTERİ','Oyun duraklatıldı',`Bölüm ${this.level.id}: ${this.level.title}.\n\nBir nefes al, kıyıda inşa ettiğin savunmalar seni bekliyor.`,'OYUNA DÖN →',()=>this.resume(),'ANA MENÜ',()=>this.toMenu());}
 toMenu(){if(this.state==='play')this.save();this.hideDialog();this.state='menu';this.enemies.clear();this.buildings.clear();this.weapons.clear();this.fx.clear();$('hud').classList.add('hidden');$('mainMenu').classList.remove('hidden');$('pigeonDialog').classList.add('hidden');$('helpPanel').classList.add('hidden');$('settingsPanel').classList.add('hidden');$('scoresPanel').classList.add('hidden');this.world.setInterior(false);this.unlock();this.updateMenuInfo();}
 say(s,seconds=3){this.toastDuration=seconds;$('storyToast').textContent=s;$('storyToast').classList.remove('hidden');}
 openHelp(){this.modalReturn=this.state;if(this.state==='play'){this.state='paused';this.save();this.unlock();}$('helpPanel').classList.remove('hidden');}
 closeHelp(){$('helpPanel').classList.add('hidden');if(this.modalReturn==='play'){this.state='play';this.lock();}else this.state=this.modalReturn;}
 openSettings(){this.modalReturn=this.state;if(this.state==='play'){this.state='paused';this.save();this.unlock();}$('settingsPanel').classList.remove('hidden');this.audio.updateControls();}
 closeSettings(){$('settingsPanel').classList.add('hidden');if(this.modalReturn==='play'){this.state='play';this.lock();}else this.state=this.modalReturn;}
 openScores(){this.modalReturn=this.state;const list=SaveManager.getScores();$('scoreRows').innerHTML=list.length?list.slice(0,10).map((s,i)=>`<div class="score-row"><div><b>${String(i+1).padStart(2,'0')}. ${css(s.title||'Muhafızın nöbeti')}</b><small>${css(s.date||'')} · ${s.kills||0} düşman · ${s.beacon||0}% fener</small></div><b>${(s.score||0).toLocaleString('tr-TR')}</b></div>`).join(''):'<p>Henüz tamamlanmış bir nöbet yok. İlk mektubu gönderen sen ol!</p>';$('scoresPanel').classList.remove('hidden');}
 closeScores(){$('scoresPanel').classList.add('hidden');this.state=this.modalReturn;}
 interact(){const p=this.player,[lx,lz]=DATA.world.lighthouse,[dx,dz]=DATA.world.oilDepot,dL=Math.hypot(p.x-lx,p.z-lz),dD=Math.hypot(p.x-dx,p.z-dz);
 // The lighthouse now has manual stairs. E enters, W goes up, S goes down.
 if(p.tower==='top'){
   p.tower='stairs';p.towerT=1;
   this.world.setInterior(true);this.audio.fx('build');
   this.say('İç merdivendesin: S ile in, W ile yeniden çık. Bakış için fareyi kullan.',5);return;
 }
 if(p.tower==='stairs'){
   if(p.towerT<.04){p.tower='ground';p.x=lx;p.z=lz+6.4;this.world.setInterior(false);this.say('Fenerin girişine çıktın.',2);}
   return;
 }
 const stairDist=Math.hypot(p.x-lx,p.z-(lz+6.2));
 if(p.tower==='ground'&&stairDist<4&&!this.carriedOil){
   p.tower='stairs';p.towerT=0;this.world.setInterior(true);
   this.audio.fx('build');this.say('İç merdivene girdin. W ile çık, S ile geri in. Kamera artık dönmez.',6);return;
 }
 if(dD<9&&!this.carriedOil){this.carriedOil=true;this.audio.fx('build');this.say('Yağ fıçısını aldın. Fenerin dibine götür ve E tuşuna bas.',4);return;}
 if(dL<12){if(this.carriedOil){this.oil=Math.min(100,this.oil+67);this.carriedOil=false;this.audio.fx('good');this.say('Fenerin yağı dolduruldu. Işık yeniden güçlendi.',4);this.score+=120;return;}if(this.beacon<100){if(this.coins<38){this.say('Feneri onarmak için 38 akçe gerekli.',2.8);return;}this.coins-=38;this.beacon=Math.min(100,this.beacon+27);this.audio.fx('build');this.say('Fenerin taşları onarıldı (−38 akçe).',3);return;}this.say('Fenerin ışığı denizde yol gösteriyor. İkmal için iskeleye uğra.',3);return;}
 if(this.buildings.repairNear())return;if(dD<9&&this.carriedOil){this.say('Fıçıyı fenerin bakım noktasına taşı.',3);return;}this.say('Etkileşim için iskeledeki yağ fıçısına veya fenere yaklaş.',3);}
 hurt(amount){this.health=Math.max(0,this.health-amount);const f=$('damageFlash');f.classList.remove('pain-now');void f.offsetWidth;f.classList.add('pain-now');this.audio.fx('damage');if(this.health===0){this.score=Math.max(0,this.score-190);this.health=65;this.player.x=DATA.world.spawn[0];this.player.z=DATA.world.spawn[1];this.player.vy=0;this.player.tower='ground';this.player.towerT=0;this.world.setInterior(false);this.say('Yaralandın, kıyı nöbetine geri döndün. 190 puan kaybettin.',5);}}
 applyLighthouseDamage(raw,e){if(this.state!=='play')return;const mitigated=raw*(e && e.land ? 0.16 : 0.09);const remaining=this.buildings.absorbDamage(mitigated);this.beacon=Math.max(0,this.beacon-remaining);if(e&&!e.land)this.buildings.damageNearby(e.x,e.z,raw*.11);this.audio.fx('impact');this.fx.puff(this.world.lighthouse.position.clone().add(V(0,12,0)),0x938b7e,5,.3,5,.9);if(this.beacon<=0)this.gameOver();}
 gameOver(){this.state='story';this.unlock();this.save();this.audio.fx('bell');this.showDialog('NÖBET KAYBEDİLDİ','Fenerin Işığı Söndü','Taş gövde yıkıldı. Akdeniz karanlığa gömüldü.\n\nFakat nöbet defterini son kez açabilir, savunmanı başka bir düzenle kurabilirsin.','BÖLÜMÜ YENİDEN OYNA →',()=>this.startLevel(this.level.id),'ANA MENÜ',()=>this.toMenu());}
 updateMovement(dt){const p=this.player,keys=this.keys,forward=(keys.has('KeyW')?1:0)-(keys.has('KeyS')?1:0),right=(keys.has('KeyD')?1:0)-(keys.has('KeyA')?1:0);
  p.moving=!!(forward||right);p.running=!!(keys.has('ShiftLeft')||keys.has('ShiftRight'));
  const [lx,lz]=DATA.world.lighthouse,base=this.world.towerBase;
  if(p.tower==='stairs'){
    // Move ONLY when W/S is held, never rotate camera to face the stairs.
    const dir=forward;
    p.moving=!!dir;
    p.towerT=clamp(p.towerT+dir*dt/(p.running?11.5:17),0,1);
    const point=this.world.stairPoint(p.towerT);
    p.x=point.x;p.y=point.y;p.z=point.z;
    if(p.towerT>=1 && dir>0){
      p.tower='top';p.x=lx-.35;p.z=lz-3.65;p.y=base+24.85;
      this.world.setInterior(false);this.say('FENER TERASI · Fareyle bak, savun. E ile merdivene dön.',5);this.score+=45;
    } else if(p.towerT<=0 && dir<0){
      p.tower='ground';p.x=lx;p.z=lz+6.4;p.y=terrainHeight(p.x,p.z)+1.74;
      this.world.setInterior(false);this.say('Fenerin kapısından dışarı çıktın.',3);
    }
    this.world.camera.position.set(p.x,p.y,p.z);
    this.world.camera.rotation.order='YXZ';
    this.world.camera.rotation.set(this.pitch,this.yaw,0,'YXZ');
    return;
  }
  const speed=(p.running?8.4:5)*(this.carriedOil?.71:1),len=Math.hypot(forward,right)||1;
  if(p.moving){const fx=-Math.sin(this.yaw),fz=-Math.cos(this.yaw),rx=Math.cos(this.yaw),rz=-Math.sin(this.yaw);
   p.x+=(fx*forward+rx*right)/len*speed*dt;p.z+=(fz*forward+rz*right)/len*speed*dt;}
  if(p.tower==='top'){
    const dd=Math.hypot(p.x-lx,p.z-lz);if(dd>3.94){p.x=lx+(p.x-lx)/dd*3.94;p.z=lz+(p.z-lz)/dd*3.94;}else if(dd<2.75){const safe=dd||1;p.x=lx+(p.x-lx)/safe*2.75;p.z=lz+(p.z-lz)/safe*2.75;}
    if(keys.has('Space')&&p.grounded){p.vy=4.2;p.grounded=false;keys.delete('Space');}
    p.vy-=17.2*dt;p.y+=p.vy*dt;const floor=base+24.85;if(p.y<=floor){p.y=floor;p.vy=0;p.grounded=true;}
  }else{
    const rad=Math.hypot(p.x,p.z);if(rad>69){p.x*=69/rad;p.z*=69/rad;}
    const d=Math.hypot(p.x-lx,p.z-lz);if(d<5){const vx=p.x-lx,vz=p.z-lz,ll=Math.hypot(vx,vz)||1;p.x=lx+vx/ll*5;p.z=lz+vz/ll*5;}
    if(keys.has('Space')&&p.grounded){p.vy=6.4;p.grounded=false;keys.delete('Space');}
    p.vy-=17.2*dt;p.y+=p.vy*dt;const ground=terrainHeight(p.x,p.z)+1.74;if(p.y<=ground){p.y=ground;p.vy=0;p.grounded=true;}
  }
  this.world.camera.position.set(p.x,p.y,p.z);this.world.camera.rotation.set(this.pitch,this.yaw,0,'YXZ');this.weaponRecoil=Math.max(0,this.weaponRecoil-dt*2.4);
 }
 startWave(){const wave=this.level.waves[this.waveIndex];this.phase='wave';this.phaseTime=0;this.spawnTick=wave.interval-.6;this.spawnQueue=[];for(const [id,count] of wave.ships)for(let i=0;i<count;i++)this.spawnQueue.push(id);this.spawnQueue.sort(()=>Math.random()-.5);for(let i=0;i<3&&this.spawnQueue.length;i++)this.enemies.spawn(this.spawnQueue.shift(),{r:rnd(116,145),angle:rnd(-1.55,1.55)});this.audio.fx('bell');this.say(`${this.level.mid[this.waveIndex]} · DALGA ${this.waveIndex+1}/3 — ${wave.name.toUpperCase()}!`,7);}
 endWave(){const wave=this.level.waves[this.waveIndex];this.enemies.retreatAll();const bonus=135+this.waveIndex*70;this.coins+=bonus;this.score+=Math.round((210+this.beacon*1.1)*this.combo);this.combo=1;this.audio.fx('good');this.waveIndex++;if(this.waveIndex>=this.level.waves.length){this.endLevel();return;}this.phase='prep';this.phaseTime=0;this.say(`Dalga püskürtüldü! +${bonus} akçe. Yeni savunma için hazırlık başlıyor.`,6);}
 updateWaves(dt){const wave=this.level.waves[this.waveIndex];if(!wave)return;this.elapsed+=dt;this.phaseTime+=dt;if(this.phase==='prep'){if(this.phaseTime>=wave.prep)this.startWave();return;}
 this.spawnTick+=dt;if(this.spawnTick>=wave.interval&&this.spawnQueue.length){this.spawnTick=0;const kind=this.spawnQueue[0];if(this.enemies.count()<38){this.spawnQueue.shift();this.enemies.spawn(kind);}if(kind==='siege')this.say('DİKKAT! Kuşatma kalyonu körfeze girdi.',5);}
 if(this.phaseTime>=wave.duration){this.endWave();}}
 endLevel(){this.state='story';this.awaitingPigeon=true;this.unlock();this.audio.fx('bell');this.score+=Math.round(this.beacon*16+this.oil*4+this.buildings.list.length*75);this.save();this.showDialog(`BÖLÜM ${this.level.number} · SON PERDE`,'Kuşların Taşıdığı Haber',this.level.outro,'GÜVERCİNLİĞE GİT →',()=>this.openPigeon());}
 renderRoutes(){const wrap=$('routeList');wrap.innerHTML=DATA.ROUTES.map((r,i)=>`<button class="route ${r.id===this.routeSelected?'sel':''}" type="button" data-route="${r.id}"><span>${i+1}. ${r.name}<small>${r.desc}</small></span><strong>${r.distance} TAHMİNİ MİL</strong></button>`).join('');wrap.querySelectorAll('.route').forEach(el=>el.addEventListener('click',()=>{this.routeSelected=el.dataset.route;this.renderRoutes();}));}
 openPigeon(){this.hideDialog();this.state='pigeon';this.unlock();this.renderRoutes();$('pigeonDialog').classList.remove('hidden');this.updatePigeonTiming();}
 updatePigeonTiming(){if(this.state!=='pigeon')return;const v=.5+.48*Math.sin(performance.now()/1800);$('windTiming').style.width=`${Math.round(v*100)}%`;$('windPct').textContent=`%${Math.round(v*100)}`;}
 launchPigeon(){if(this.state!=='pigeon')return;this.audio.ensure();const route=DATA.ROUTES.find(r=>r.id===this.routeSelected),wind=.5+.48*Math.sin(performance.now()/1800);const quality=clamp(route.base+(wind-.5)*22-route.risk*15-route.distance*.045-(this.level.id===2?5:0),44,98);const bonus=Math.round(quality*13+((180-route.distance)*2));this.score+=bonus;this.audio.fx('flap');$('pigeonDialog').classList.add('hidden');this.state='cinematic';this.awaitingPigeon=false;this.birdState={time:0,duration:5.5,route:route.id,quality,bonus};this.makePigeon();this.world.camera.position.set(-37,27,39);this.world.camera.lookAt(this.world.pigeonPerch);this.say('Mühürlü mektup kanatlandı. Güvercin, rüzgârın arasından anakaraya yöneliyor…',6);}
 makePigeon(){const root=new THREE.Group(),m=mat(0xd7d2c3,.95);ball(root,0,0,0,.47,.35,.6,m);ball(root,0,.17,-.43,.27,.25,.23,m);const wing1=box(root,-.56,.05,0,.9,.10,.6,m),wing2=box(root,.56,.05,0,.9,.10,.6,m);ball(root,0,.13,-.73,.08,.09,.17,M.orange);this.birdState.mesh=root;this.birdState.wings=[wing1,wing2];root.position.copy(this.world.pigeonPerch);this.world.scene.add(root);}
 updatePigeon(dt){const b=this.birdState;if(!b)return;b.time+=dt;const t=clamp(b.time/b.duration,0,1),s=b.mesh;const p0=this.world.pigeonPerch;s.position.copy(p0).add(V(t*170,28*Math.sin(t*PI)+t*62,-t*175));s.scale.setScalar(1.0-t*.76);s.rotation.y=-PI/4+t*.6;this.world.camera.position.lerp(V(-37+t*83,27+t*54,39-t*45),Math.min(1,dt*.7));this.world.camera.lookAt(s.position);b.wings[0].rotation.z=Math.sin(b.time*22)*.65;b.wings[1].rotation.z=-Math.sin(b.time*22)*.65;if(b.time>b.duration){remove3d(b.mesh);this.birdState=null;this.finishPigeon(b);}}
 finishPigeon(b){const result=`Seçilen rota: ${DATA.ROUTES.find(r=>r.id===b.route).name}.\nRüzgâr uygunluğu ve mesafe hesabına göre ulaştırma güveni: %${Math.round(b.quality)}.\nHaberci puanı: +${b.bonus}.`;SaveManager.addScore({title:`Bölüm ${this.level.id} · ${this.level.title}`,score:Math.round(this.score),date:new Date().toLocaleDateString('tr-TR'),kills:this.kills,beacon:Math.round(this.beacon)});
 this.state='story';this.unlock();if(this.level.id===1){SaveManager.setProgress({unlocked:2,completed:1});this.showDialog('BÖLÜM I · MEKTUP YOLA ÇIKTI','İlk Haber Anakaraya Uçtu',`Kırlangıç Adası bir gece daha ayakta kaldı.\n\n${result}\n\nAncak uzaktan daha büyük ve düzenli bir donanmanın yelkenleri beliriyor…`,'BÖLÜM II · KUŞATMAYA GEÇ →',()=>this.startLevel(2),'ANA MENÜ',()=>{SaveManager.write({level:2,elapsed:0,phase:'prep',phaseTime:0,waveIndex:0,health:100,beacon:100,oil:77,coins:350,score:0});this.toMenu();});}
 else {SaveManager.setProgress({unlocked:2,completed:2});SaveManager.clear();this.showDialog('SON SAHNE · AKDENİZ 1565','Fener Hâlâ Yanıyor',`İkinci kuş, güneşin ilk ışıklarıyla Osmanlı kıyısına doğru uçtu.\n\n${result}\n\nGarnizon sancakları uzaktan seçiliyor. İki nöbet boyunca feneri yaşattın. Bu küçük ada artık denizcilere yol göstermeyi sürdürecek.\n\nToplam bölüm puanı: ${Math.round(this.score).toLocaleString('tr-TR')}.`,'ANA MENÜYE DÖN →',()=>this.toMenu(),'TEKRAR OYNA',()=>this.startLevel(1));}}
 nearInteraction(){const p=this.player,[lx,lz]=DATA.world.lighthouse,[dx,dz]=DATA.world.oilDepot;let msg='';if(p.tower==='top')msg='FENER TERASI · E: İÇ MERDİVENE GİR';else if(p.tower==='stairs')msg=`FENER İÇ MERDİVENİ · W: ÇIK / S: İN · %${Math.round(p.towerT*100)} TAMAMLANDI`;else if(Math.hypot(p.x-lx,p.z-(lz+6.2))<4&&!this.carriedOil)msg='E · FENERİN İÇ MERDİVENİNE GİR';const dl=Math.hypot(p.x-lx,p.z-lz),dd=Math.hypot(p.x-dx,p.z-dz);if(!msg&&dl<12){msg=this.carriedOil?'E · YAĞI DENİZ FENERİNE DOLDUR':this.beacon<100?'E · FENERİ ONAR (38 AKÇE)':'DENİZ FENERİ · IŞIK DÜZENİ';}else if(!msg&&dd<9){msg=this.carriedOil?'T · İSKELEDEN CEPHANE İKMALİ':'E · YAĞ FİÇISINI AL · T · CEPHANE İKMALİ';}else if(!msg&&this.buildings.list.some(b=>Math.hypot(b.x-p.x,b.z-p.z)<9&&b.hp<b.maxHP)){msg='E · YAKIN SAVUNMA YAPISINI ONAR';}if(msg){$('nearHint').textContent=msg;$('nearHint').classList.remove('hidden');}else $('nearHint').classList.add('hidden');}
 updateHud(){if(this.state==='menu')return;const ratio=(n,max)=>`${Math.round(clamp(n/max,0,1)*100)}%`;$('hpLabel').textContent=`${Math.ceil(this.health)}/100`;$('hpBar').style.width=ratio(this.health,100);$('lighthouseLabel').textContent=`${Math.ceil(this.beacon)}/100`;$('lighthouseBar').style.width=ratio(this.beacon,100);$('oilLabel').textContent=`${Math.round(this.oil)}%`;$('oilBar').style.width=ratio(this.oil,100);$('oilCarried').classList.toggle('hidden',!this.carriedOil);$('coins').textContent=Math.round(this.coins);$('score').textContent=Math.round(this.score).toLocaleString('tr-TR');$('combo').textContent=`×${this.combo.toFixed(1)}`;
 $('hudLevel').textContent=`${this.level.number} · ${this.level.title}`;const total=this.level.waves.reduce((a,w)=>a+w.prep+w.duration,0),left=Math.max(0,total-this.elapsed);$('timer').textContent=`${String(Math.floor(left/60)).padStart(2,'0')}:${String(Math.floor(left%60)).padStart(2,'0')}`;const w=this.level.waves[clamp(this.waveIndex,0,2)];$('waveCount').textContent=`${this.waveIndex+1} / 3 · ${this.phase==='prep'?'Hazırlık':'Çatışma'}`;$('enemyCount').textContent=this.enemies.count();$('waveProgress').firstElementChild.style.width=ratio(this.phaseTime,this.phase==='prep'?w.prep:w.duration);$('objective').textContent=this.phase==='prep'?`Yeni dalga ${Math.max(0,Math.ceil(w.prep-this.phaseTime))} saniye sonra. Savunmaları kur, yağ taşı.`:`${w.name}: Korsanlara diren; fenerin yıkılmasına izin verme.`;
 const cfg=DATA.WEAPONS[this.weaponIndex],ammo=this.weapons.ammo[this.weaponIndex];$('weaponNum').textContent=String(this.weaponIndex+1).padStart(2,'0');$('weaponName').textContent=cfg.name;$('weaponStatus').textContent=ammo.reload>0?`Dolduruluyor… ${ammo.reload.toFixed(1)} sn`:`${cfg.description}`;$('ammo').textContent=`${ammo.clip} / ${ammo.reserve}`;$('ammoText').textContent=this.weaponIndex===1?'OK':'MÜHİMMAT';$('windLine').textContent=`Rüzgâr: ${this.wind.x>0?'batıya':'doğuya'} ${Math.abs(this.wind.x).toFixed(1)} birim/sn`;
 $('weatherText').textContent=this.level.id===1?(this.elapsed>180?'YAKLAŞAN YAĞMUR · SERT ESİNTİ':'AÇIK DENİZ · GÜNBATIMI'):(this.elapsed<130?'YOĞUN SİS · DÜŞÜK GÖRÜŞ':'SİS ARASINDA YAĞMUR');this.nearInteraction();this.updateRadar();}
 updateRadar(){const me=this.player,wrap=$('radarDots');const dots=this.enemies.list.slice(0,36);wrap.innerHTML=dots.map(e=>{const x=clamp((e.x-me.x)/320*98+48,6,92),y=clamp((e.z-me.z)/320*98+48,6,92);return `<div class="radar-dot" style="left:${x}%;top:${y}%"></div>`;}).join('');}
 save(){if(!['play','paused','story','pigeon'].includes(this.state)||!this.level)return false;const state={version:2,level:this.level.id,elapsed:this.elapsed,phase:this.phase,phaseTime:this.phaseTime,waveIndex:this.waveIndex,awaitingPigeon:this.awaitingPigeon,spawnQueue:this.spawnQueue,spawnTick:this.spawnTick,health:this.health,beacon:this.beacon,oil:this.oil,carriedOil:this.carriedOil,coins:this.coins,score:this.score,kills:this.kills,combo:this.combo,player:{...this.player},yaw:this.yaw,pitch:this.pitch,weaponIndex:this.weaponIndex,weapons:this.weapons.serialize(),buildings:this.buildings.serialize(),enemies:this.enemies.serialize(),date:Date.now()};return SaveManager.write(state);}
 update(dt){if(this.state==='menu'){const t=performance.now()*.00012;this.menuCamAngle+=dt*.027;this.world.camera.position.set(Math.sin(this.menuCamAngle)*87,36,Math.cos(this.menuCamAngle)*89);this.world.camera.lookAt(0,11,0);this.world.update(dt,this.time,null);this.fx.update(dt);return;}
 if(this.state==='pigeon'){this.updatePigeonTiming();this.world.update(dt,this.time,this);return;}
 if(this.state==='cinematic'){this.time+=dt;this.updatePigeon(dt);this.world.update(dt,this.time,this);this.fx.update(dt);return;}
 if(this.state!=='play'){this.world.update(dt,this.time,this);return;}
 const simDt=dt*this.debugSpeed;this.time+=dt;this.updateMovement(dt);this.updateWaves(simDt);if(this.state!=='play')return;
 this.oil=Math.max(0,this.oil-simDt*.25);if(this.oil>0)this.score+=simDt*.65;else {this.oilPenaltyTick+=simDt;if(this.oilPenaltyTick>22){this.oilPenaltyTick=0;this.score=Math.max(0,this.score-110);this.say('FENER SÖNDÜ! Bir ticaret gemisi kayalara oturdu: −110 puan.',4);this.world.wreckMerchant();this.audio.fx('bell');}}
 this.wind.x+=Math.sin(this.time*.12)*dt*.08;this.wind.z+=Math.cos(this.time*.09)*dt*.04;this.wind.x=clamp(this.wind.x,-2.8,2.8);this.wind.z=clamp(this.wind.z,-2.8,2.8);
 this.enemies.update(dt);this.buildings.update(dt);this.weapons.update(dt);this.fx.update(dt);this.buildings.updatePreview();this.world.update(dt,this.time,this);this.combo=Math.max(1,this.combo-dt*.005);this.toastDuration-=dt;if(this.toastDuration<=0)$('storyToast').classList.add('hidden');
 this.lastHud+=dt;if(this.lastHud>.12){this.updateHud();this.lastHud=0;}
 this.lastSave+=dt;if(this.lastSave>8){this.save();this.lastSave=0;}
 if(Math.random()<dt*.11)this.audio.fx('gull');}
 loop(now){const dt=clamp((now-this.tickPrev)/1000,.001,.055);this.tickPrev=now;try{this.update(dt);this.world.render();if(this.state==='play'&&!this.adapted){this.fpsTime+=dt;this.fpsFrames++;if(this.fpsTime>4){const fps=this.fpsFrames/this.fpsTime;if(fps<48){this.world.renderer.setPixelRatio(Math.min(devicePixelRatio,1));this.adapted=true;}this.fpsTime=0;this.fpsFrames=0;}}}catch(err){console.error('Son Nöbet çalışma hatası:',err);if(!$('dialog').classList.contains('hidden')){}else{this.state='paused';this.showDialog('OYUN HATASI','Beklenmeyen bir sorun oluştu','Bu tarayıcıda oyun sahnesinde bir hata yaşandı. Kayıt alınabildiyse Devam Et ile kaldığın noktadan dönebilirsin. Ayrıntılar için tarayıcının geliştirici konsoluna bak.','ANA MENÜ',()=>this.toMenu());}}requestAnimationFrame(this._boundLoop);}
}
export { Game };
