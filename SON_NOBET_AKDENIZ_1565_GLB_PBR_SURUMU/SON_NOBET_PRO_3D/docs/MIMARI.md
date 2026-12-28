# Teknik mimari

`index.html` Türkçe HUD'ı, hikâye pencerelerini ve yükleyiciyi barındırır. `styles.css` tüm menü ve HUD stilleridir.

`src/config.js`: Düşman tipleri (12), inşaatlar (5), silahlar (3), görevler (2), dalga planları (6), güvercin rotaları. Yeni içerik için ilk bakılacak yer.

`src/core.js`: Three.js referansı, matematik, geometri, paylaşılan malzemeler, yerel albedo/normal/roughness doku yükleme fonksiyonu.

`src/world.js`: Three.js WebGLRenderer, kamera, ton eşleme, güneş, sis, procedural arazi, kayalıklar, deniz suyu shader'ı, evler, kule/merdiven, gemi gövdeleri ve yelkenler. Gelen `update` çağrılarıyla çevre canlanır.

`src/enemies.js`: Gemiler/çıkarma birlikleri, saldırı ve isabet, etki, batma, dalgalar arası geri çekilme. Görünümleri `world.makeShip()` ve `world.makeRaider()` üretir.

`src/buildings.js`: Savunma yapıları inşa etme/onarım, hayalet önizleme, menzil kontrolü, otomatik ateş.

`src/weapons.js`: Arkebüz, yay ve top mermi hızı, hasar, düşüş, dolum ve şarjör yönetimi.

`src/effects.js`: Duman, iz, kıvılcım vb. efektler. Düşük parçacık bütçesi.

`src/audio.js`: Web Audio API, deniz ve müzik üretimi, silah ve martı sesleri, ses seviyesi/mute.

`src/save.js`: localStorage tabanlı kayıt/puan/ilerleme. Eski sürümle aynı anahtarlar korunmuştur; aynı origin'de kayıtlar görünebilir.

`src/game.js`: Girdi, kamerayı yönlendirme, FPS hareketi, kule merdiveni, oyun durumu, hikâye diyaloğu, güvercin, dalgalar, menü, otomatik kayıt.

`src/main.js`: Başlatma, servis referansları ve hata mesajları.

`assets/textures`: `*_albedo.jpg`, `*_normal.png`, `*_roughness.jpg` malzeme kümeleri. Doku adını kodda `setPBR(M.*, 'ad')` ile bağlayın.

`tools/baslat.ps1`: Yalnız localhost üzerinde çalışan Windows HTTP sunucusu. İlk seferde Three.js'i vendor klasörüne indirmeyi dener.

## Yeni düşman ekleme

`src/config.js` içindeki `DATA.ENEMIES` nesnesine yeni `id` ve özellikler (`hp`, `speed`, `damage`, `reward`, `scale`, `role`, `crew`, `fire`) tanımlayın. `DATA.LEVELS[...].waves[...].ships` dizisine `[id, sayı]` ekleyin. Yeni bir model sınıfı gerekirse `world.makeShip` içinde koşullu görünüm tanımı ekleyin.

## Yeni seviye ekleme

`DATA.LEVELS` dizisine yeni nesne ekleyin; `intro`, `mid`, `outro`, `startingMoney`, `weather`, `wind` ve 3 dalga ile çalışır. Bölüm sonrası hikâye dallandırması `game.finishPigeon()` içindedir; üçüncü bölüm için bu dal da güncellenmelidir. Sadece veri tablosu eklemek tek başına **3. bölümün sonuna otomatik geçiş sağlamaz**.
