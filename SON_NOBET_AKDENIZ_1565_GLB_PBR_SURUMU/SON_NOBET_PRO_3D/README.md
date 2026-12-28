# SON NÖBET — Akdeniz 1565 | 3B MODEL + PBR SÜRÜMÜ

> Klasörlü, geliştirilebilir FPS × tower defense prototipi. Buradaki **gerçek** GLB dosyaları ayrı yerel modellerdir; ancak profesyonel tarama/fotogrametri yerine bu proje için hazırlanmış özgün 3B modellerdir. PBR kaplamalar da özgün olarak üretilmiştir, lisanslı fotoğraf taramaları değildir. Oyun AAA/fotogerçekçi seviyesinde değildir.

## Çalıştırma

**Windows:** ZIP'i tümüyle çıkarın; `BASLAT_WINDOWS.bat` dosyasına çift tıklayın. Açılan `http://localhost:8765/` adresinden oyunu başlatın. Windows SmartScreen uyarısı çıkarsa dosyayı kendi kaynaklarınla doğrulamadan çalıştırmayın. Alternatif: oyun klasöründe PowerShell açıp `py -m http.server 8765`, sonra Chrome/Edge'de `http://localhost:8765/`.

**Linux / macOS:** `sh BASLAT_MAC_LINUX.sh` veya `python3 -m http.server 8765 --bind 127.0.0.1`.

**İnternet:** Başlatıcı ilk çalışmada Three.js kütüphanesini `vendor/` klasörüne indirmeyi dener. Kütüphane bir kez indirildikten sonra internet olmadan da çalışabilir. `file://` ile `index.html` dosyasını doğrudan açmayın: tarayıcı ES modüllerine ve GLB dosyalarına izin vermez.

## Merdiven — önceki hataya yönelik düzeltme

1. Fenerin önündeki ahşap kapıya yaklaşın.
2. **E** ile iç merdivene girin (artık dışarıda otomatik dönen kamera yok).
3. **W** basılı tutarak basamakları çıkın; **S** ile geri inin.
4. **Mouse** ile istediğiniz yöne bakın. Kamera otomatik dönmez.
5. Üst terasa gelince serbestçe yürüyüp ateş edebilirsiniz; **E** ile iç merdivene geri dönün.

## Normal kontroller

| Komut | Tuş |
| --- | --- |
| Yürü / koş / zıpla | WASD / Shift / Space |
| Bak / nişan al / ateş | Fare / sağ tık / sol tık |
| Silah değiştir (arkebüz, yay, küçük top) | 1, 2, 3 |
| Doldur | R |
| Yapı modu / seç / kur | B / 1–5 / sol tık |
| Etkileşim, yağ taşı, onar | E |
| Kaydet / duraklat / ses | F5 / P veya Esc / M |
| Yardım | H |

## Yeni 3B modeller

- `assets/models/FENER_1565_DETAYLI.glb`: özgün bir 1500'ler kıyı feneri; gerçek taş bloklar, duvar derzleri, balkon, bronz/metal korkuluklar, pencereler, kapı, yağ lambası, kubbe.
- `assets/models/KADIRGA_1565.glb`: Akdeniz kadırgası, ayrı tekne gövdesi, kürekler, halatlar, yelkenler.
- `assets/models/KUSATMA_KALYONU_1565.glb`: ağır gemi, üç direk, top namluları, kavisli yelkenler.
- `src/model-loader.js`: internet gerektirmeyen, yerel **statik GLB 2.0** yükleyicisi. Bu oyun için üretilen dosyaları destekler; iskelet/animasyon, sıkıştırmalı Draco ve KTX2 desteklemez.
- `assets/textures/pro_*`: kendi ürettiğimiz taş, kaya, bakır, harç, ahşap, yelken ve kiremit için 1024×1024 renk (albedo), normal ve pürüzlülük (roughness) haritaları.

**Not:** Oyun ilk açılırken GLB modeli asenkron olarak yüklenir. Yüklenene kadar basit yedek fener/gemi görünebilir; model indirme başarısız olursa yedek kullanılır ve hata tarayıcı konsoluna yazılır. Gemilerde aynı dosya birçok düşman arasında bellekte paylaşılır.

## Korunan sistemler

- 2 hikâyeli bölüm, bölüm başına 3 saldırı dalgası, 49 + 69 planlanan gemi spawn'ı.
- Silahların balistikleri; fareyle FPS; maliyetli kıyı savunmaları; fener yağı ve bütünlüğü; güvercin rotası ve zamanlama; gün dönümü, sis ve fırtına; Web Audio sesleri.
- `localStorage` ile otomatik kayıt, devam etme ve skor tablosu.

## Mimari ve genişletme

- `src/config.js`: silah, düşman, dalga ve savunma ekonomisi verileri.
- `src/world.js`: Three.js dünya sahnesi ve GLB yerleşimleri.
- `src/model-loader.js`: statik GLB ayrıştırma.
- `src/game.js`: oyuncu fiziği, merdiven, senaryo, kayıt, HUD.
- `src/enemies.js`, `src/buildings.js`, `src/weapons.js`: oynanış.
- `assets/models/` ve `assets/textures/`: alternatif yüksek detaylı modellerin yerleştirileceği dizinler.

## Gerçekçilikte halen eksik kalanlar

Bu teslim **GLB + PBR varlık hattına ilk geçiştir**, gerçek fotoğraf/fotogrametri eşdeğeri değildir. Gemilerin mürettebatı animasyonlu insan modeli değildir; taş, yelken ve dalga mekaniği görsel/oyun odaklıdır. Profesyonel taranmış kaya dokuları, yüksek kaliteli karakter/elyaf simülasyonu, HDRI gökyüzü ve deniz yüzeyi için daha ileri paket gerekecek. 60 FPS bütün bilgisayarlarda doğrulanmış değildir; kalite ayarını azaltabilirsiniz.

Yerel GLB ve PBR dosyalarının içeriği **bu prototip için özgün üretildi**, dışarıdan fotoğraf/model indirilip pakete eklenmedi. Dış kaynaklardan CC0 yüksek kaliteli modeller için `docs/GELISTIRME_ASSETLER.md` dosyasına bakın.
