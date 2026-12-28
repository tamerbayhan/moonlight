/* SON NÖBET — audio modülü. */
import { DATA } from './config.js';
import { THREE, $, clamp, lerp, rnd, PI, V, css, G, M, mat, mesh, box, cyl, ball, rod, remove3d, terrainHeight, seaH } from './core.js';
class AudioBus{
 constructor(){this.ctx=null;this.master=null;this.volume=.65;this.muted=false;this.musicTimer=null;this.noteStep=0;this.ambience=null;try{const v=JSON.parse(localStorage.getItem('sonnobet_audio')||'{}');if(Number.isFinite(v.volume))this.volume=v.volume;if(typeof v.muted==='boolean')this.muted=v.muted;}catch(e){}this.updateControls();}
 updateControls(){$('volume').value=Math.round(this.volume*100);$('volumeOut').textContent=`${Math.round(this.volume*100)}%`;$('muteToggle').checked=!this.muted;}
 ensure(){if(!this.ctx){this.ctx=new (window.AudioContext||window.webkitAudioContext)();this.master=this.ctx.createGain();this.master.gain.value=this.muted?0:this.volume*.45;this.master.connect(this.ctx.destination);this.ambienceStart();this.musicStart();}if(this.ctx.state==='suspended')this.ctx.resume().catch(()=>{});}
 apply(){if(this.master)this.master.gain.setTargetAtTime(this.muted?0:this.volume*.45,this.ctx.currentTime,.025);this.updateControls();try{localStorage.setItem('sonnobet_audio',JSON.stringify({volume:this.volume,muted:this.muted}));}catch(e){}}
 tone(freq,start=.0,duration=.4,shape='sine',gain=.15,destination=null){if(!this.ctx)return;const t=this.ctx.currentTime+start,osc=this.ctx.createOscillator(),gn=this.ctx.createGain();osc.type=shape;osc.frequency.setValueAtTime(freq,t);gn.gain.setValueAtTime(.001,t);gn.gain.exponentialRampToValueAtTime(Math.max(.001,gain),t+.014);gn.gain.exponentialRampToValueAtTime(.001,t+duration);osc.connect(gn);gn.connect(destination||this.master);osc.start(t);osc.stop(t+duration+.02);}
 noise(duration=.4,freq=800,gain=.14,low=true){if(!this.ctx)return;const sr=this.ctx.sampleRate,len=Math.floor(sr*duration),buff=this.ctx.createBuffer(1,len,sr),data=buff.getChannelData(0);for(let i=0;i<len;i++)data[i]=(Math.random()*2-1)*(1-i/len);const source=this.ctx.createBufferSource();source.buffer=buff;const filter=this.ctx.createBiquadFilter();filter.type=low?'lowpass':'highpass';filter.frequency.value=freq;const gn=this.ctx.createGain();gn.gain.value=gain;source.connect(filter);filter.connect(gn);gn.connect(this.master);source.start();}
 ambienceStart(){if(!this.ctx)return;const sr=this.ctx.sampleRate,b=this.ctx.createBuffer(1,sr*5,sr),p=b.getChannelData(0);let prev=0;for(let i=0;i<p.length;i++){prev=(prev*.997+((Math.random()*2)-1)*.003);p[i]=prev;}const src=this.ctx.createBufferSource();src.buffer=b;src.loop=true;const filter=this.ctx.createBiquadFilter();filter.type='lowpass';filter.frequency.value=600;const g=this.ctx.createGain();g.gain.value=.44;src.connect(filter);filter.connect(g);g.connect(this.master);src.start();this.ambience=src;}
 musicStart(){if(this.musicTimer)return;const notes=[196,220,246.94,293.66,246.94,220,196,164.81,196,246.94,261.63,220,196,164.81,146.83,164.81];this.musicTimer=setInterval(()=>{if(!this.ctx||this.ctx.state!=='running'||!G.game||G.game.state==='menu')return;const i=this.noteStep++%notes.length,f=notes[i];this.tone(f,0,.55,'triangle',.022);this.tone(f*2,0,.27,'sine',.008);if(i%4===0){this.tone(f/2,0,2.0,'sine',.018);this.tone(73.42,0,.22,'triangle',.022);}},470);}
 fx(type){if(!this.ctx)return;switch(type){
 case 'arquebus':this.noise(.42,450,.5);this.tone(94,0,.27,'sawtooth',.20);break;
 case 'bow':this.tone(210,0,.12,'triangle',.085);this.tone(620,.03,.15,'sine',.04);break;
 case 'swivel':case 'cannon':this.noise(.8,230,.79);this.tone(62,0,.8,'sawtooth',.23);break;
 case 'hit':this.tone(410,0,.10,'triangle',.12);break;
 case 'impact':this.noise(.35,620,.22);this.tone(85,0,.24,'triangle',.13);break;
 case 'bell':for(let i=0;i<3;i++){this.tone(370*(1+i*.15),i*.13,1.4,'sine',.12);}break;
 case 'flap':this.noise(.15,250,.06);this.tone(186,0,.09,'sine',.04);break;
 case 'gull':this.tone(1175,0,.20,'sine',.04);this.tone(840,.22,.21,'sine',.035);break;
 case 'build':this.tone(370,0,.1,'triangle',.11);this.tone(554,.11,.21,'triangle',.09);break;
 case 'reload':this.noise(.12,1550,.08);this.tone(320,0,.12,'square',.025);break;
 case 'damage':this.tone(95,0,.35,'sawtooth',.14);break;
 case 'good':this.tone(392,0,.23,'triangle',.11);this.tone(493.9,.2,.25,'triangle',.11);this.tone(587.3,.39,.45,'triangle',.12);break;
 }}
}
export { AudioBus };
