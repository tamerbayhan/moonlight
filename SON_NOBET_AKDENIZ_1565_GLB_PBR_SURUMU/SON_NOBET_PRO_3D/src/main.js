import { Game } from './game.js';
import { DATA } from './config.js';
import { G } from './core.js';
import { SaveManager } from './save.js';

try {
  const game = new Game();
  document.getElementById('loading').classList.add('hidden');
  G.game=game;G.render=game.world;G.audio=game.audio;
  window.__SonNobet={game,DATA,SaveManager};
  console.info('[SON NÖBET STÜDYO] 3B sahne başlatıldı, %s düşman türü / %s seviye.',Object.keys(DATA.ENEMIES).length,DATA.LEVELS.length);
} catch(err) {
  console.error('[SON NÖBET STÜDYO] Başlatma hatası',err);
  const el=document.getElementById('loading');
  el.innerHTML='<b>OYUN BAŞLATILAMADI</b><small>Hata: '+String(err.message||err).replace(/[<>]/g,'')+'</small>';
  el.classList.add('load-error');
}
