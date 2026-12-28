# Fotoğraf düzeyinde gerçeklik hedefi — teknik yol haritası

Referans: yüksek uçurumun üzerinde beyaz taş deniz feneri, kiremit çatılar, uzak ufka açılan deniz, gün batımının doğal tonları. Fotoğraf, görsel yönlendirmedir; sahne varlığı değildir.

## Bu sürüm

- 3B poligon taş deniz feneri, taş basamaklar, kıyı kayalıkları, evler ve gemiler.
- Sekiz adet yerel, 768px prosedürel yüzey dokusu; renk+normal+pürüzlülük haritası.
- Açık dünya hissi için özel deniz yüzey shader'ı ve gökyüzü gradyanı.
- FPS kamera, iki bölüm, toplam 118 planlanan gemi ve on iki düşman sınıfı.

## Görsel hedefe ulaşmak için

1. **Fotogrametri / PBR**: taranmış kayalık, kireç taşı, sıva, ahşap, kumaş malzemeleri (uygun lisanslı 1K-4K). Dokuların kaynak ve lisans kayıtlarını ekle.
2. **Tarihsel 3B modelleme**: gerçek dönem kadırgaları, Latin yelkenli çektiriler, ağır kalyon (dönem doğruluğu), mürettebat, 1565 mimarisi; Blender → sıkıştırılmış `.glb`.
3. **Görsel motor**: HDRI gökyüzü, yumuşak PCF gölge, LOD ve GPU instancing, fiziksel atmosfer, hacimsel sis, transparan kıyı köpüğü.
4. **Animasyon**: yelken kumaş deformasyonu, kürek ve gemi hidrodinamiği, asker iskelet animasyonları; yerçekimi ve rüzgârla tutarlı parçacıklar.
5. **Oynanış doğrulama**: genişlik/uzaklık ölçeği, PBR ve FPS testleri gerçek kullanıcı donanımında; denge tablosu.

İlk aşama için hedef **yüksek kaliteli gerçekçi stil**. Fotoğrafla ayırt edilemeyecek oyun görüntüsü bu teslimatın kapsamı değildir.
