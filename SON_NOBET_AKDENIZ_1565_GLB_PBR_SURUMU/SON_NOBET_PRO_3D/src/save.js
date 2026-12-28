/* SON NÖBET — save modülü. */
import { DATA } from './config.js';
import { THREE, $, clamp, lerp, rnd, PI, V, css, G, M, mat, mesh, box, cyl, ball, rod, remove3d, terrainHeight, seaH } from './core.js';
class SaveManager{
 static key='son_nobet_1565_2bolum_kayit_v2';static scoresKey='son_nobet_1565_skor_v2';static progressKey='son_nobet_1565_ilerleme_v2';
 static read(){try{return JSON.parse(localStorage.getItem(this.key)||'null');}catch(e){return null;}}
 static write(value){try{localStorage.setItem(this.key,JSON.stringify(value));return true;}catch(e){return false;}}
 static clear(){try{localStorage.removeItem(this.key);}catch(e){}}
 static getScores(){try{return JSON.parse(localStorage.getItem(this.scoresKey)||'[]');}catch(e){return [];}}
 static addScore(entry){try{const list=this.getScores();list.push(entry);list.sort((a,b)=>b.score-a.score);localStorage.setItem(this.scoresKey,JSON.stringify(list.slice(0,15)));}catch(e){}}
 static getProgress(){try{return JSON.parse(localStorage.getItem(this.progressKey)||'{}');}catch(e){return {};}}
 static setProgress(p){try{localStorage.setItem(this.progressKey,JSON.stringify(p));}catch(e){}}
}
export { SaveManager };
