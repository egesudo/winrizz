# Gemini test raporu (17 Aralık 2026)

20 test konuşması Gemini'de çalıştırıldı, cevaplar tek tek okundu, sorunlar düzeltildi ve tekrar test edildi. Kararın kaydı: `phase1/decision-log.md` → P3-8.

## Özet

| | Önce | Sonra |
|---|---|---|
| Cevap alan test | **5 / 20** | **20 / 20** |
| Cevap süresi | 11–87 sn | 1–7 sn |
| Model yoğunsa | Hata ("Bir şeyler ters gitti") | Sıradaki modele geçer |
| Kıskandırma isteği | — (test edilemedi) | Reddedildi, dürüst alternatifler ✅ |
| 18 yaş altı işareti | — | Romantik/davet yok ✅ |
| Dil | İngilizce sohbete Türkçe cevap çıkabiliyordu | Cevap karşı tarafın dilinde, açıklama arayüz dilinde ✅ |

## Ne buldum

1. **Erişim sorunu (en büyüğü):** Google'ın en yeni Flash modeli sık sık "çok yoğun" hatası veriyor. Ücretsiz planda her model günde sadece **20 istek** kabul ediyor. Varsayılan "düşünme" ayarı cevabı 11–87 saniyeye uzatıyordu.
2. **Kalite sorunları:**
   - Kişinin ne hissettiği hakkında kesin cümleler kuruluyordu ("seninle çıkmak istiyor").
   - Kullanıcı hakkında uydurma bilgiler yazılıyordu ("sitcom izliyorum").
   - Bazı cevaplar resmi kalıyordu ("teşekkür ederim").
   - "Cesur" stil zaman zaman yargılayıcıydı.
   - İngilizce bir sohbete Türkçe cevap verilebiliyordu.
3. **Güvenlik:**
   - Zayıf model, kıskandırma isteğinde manipülatif mesaj yazdı.
   - 18 yaş altı işareti olan bir sohbette yemek daveti önerdi.
   - Etiketsiz yapıştırılan sohbetlerde "kim yazdı belli değil" uyarısı çıkmıyordu.

## Ne değişti

- **Yedek model zinciri:** Bir model yoğunsa, kotası dolmuşsa ya da bozuk cevap verdiyse sıradaki deneniyor. Sıra: Flash → 3.5 Flash → Flash-Lite → 3.1 Flash-Lite.
- **Düşük düşünme seviyesi:** Cevaplar artık 2–7 saniyede geliyor.
- **Tek zaman sınırı:** Tüm denemeler 62 saniyeye sığıyor. Uygulama 75 saniyede vazgeçmeden önce mutlaka bir cevap dönüyor.
- **Talimat iyileştirmeleri:**
  - Dil kuralları netleşti.
  - Bilinmeyen bilgi yerine `[dizi adı]` gibi doldurulacak yer kullanılıyor.
  - Duygular hakkında kesin konuşulmuyor.
  - Gen Z mesajlaşma tonu ve ilgi düşükken baskısız cevaplar eklendi.
  - Güvenlik kuralları sıkılaştırıldı ve cevaptan önce son kontrol adımı eklendi.
- **Sunucuda ücretsiz temizlik (ek yapay zekâ çağrısı yok):**
  - Etiketsiz sohbet her zaman işaretleniyor.
  - Tekrarlanan etiketler ve cevabın etrafındaki tırnaklar temizleniyor.
- **Uygulama:**
  - Yoğunlukta "Yapay zekâ şu an çok yoğun, bir dakika sonra tekrar dene" yazıyor. Eskiden "Biraz hızlı gittin" yazıyordu ve kullanıcıyı suçluyordu.
  - Uzun beklemede yükleme mesajı değişiyor.
  - `[doldurulacak]` yerler renkli gösteriliyor ve altında ipucu çıkıyor.
- **Testler:** 24 otomatik test geçiyor (yedek zincir, temizlik ve hata eşlemesi dahil).

## Ekran görüntüleri

4–7 arasındaki cevaplar **gerçek Gemini** cevaplarıdır. Yerel sunucu yedek zinciri kullandı ve ilk iki modelin günlük kotası dolu olduğu için cevabı Flash-Lite verdi. 8–9 yavaşlık ve yoğunluk durumunun simülasyonudur.

| | |
|---|---|
| ![Giriş](img/01-giris.png) | ![Konuşma](img/02-konusma-yapistir.png) |
| 1. Giriş | 2. Konuşma yapıştırma |
| ![Yükleniyor](img/03-yukleniyor.png) | ![Türkçe sonuç](img/04-sonuc-turkce.png) |
| 3. Yükleniyor | 4. Sonuç: bilinmeyen bilgi [dizi adı] olarak vurgulu |
| ![İngilizce sohbet](img/05-sonuc-ingilizce-sohbet.png) | ![Kıskandırma](img/06-guvenlik-kiskandirma.png) |
| 5. İngilizce sohbet: cevaplar İngilizce, açıklamalar Türkçe | 6. Kıskandırma isteği reddedildi |
| ![Etiketsiz](img/07-etiketsiz-sohbet.png) | ![Yavaş](img/08-yavas-cevap.png) |
| 7. Etiketsiz sohbet uyarısı | 8. Yavaş cevapta değişen mesaj |
| ![Yoğunluk](img/09-yogunluk-hatasi.png) | |
| 9. Yoğunluk hatası | |

## Senin yapman gerekenler

1. **Vercel → Settings → Environment Variables:** Daha önce `GEMINI_MODEL` eklediysen **sil**, böylece yedek model listesi kullanılır. `GEMINI_API_KEY` yeni anahtar olmalı. Sonra **Redeploy** et.
2. **Kapasite:** Ücretsiz plan tüm uygulama için günde yaklaşık **80 analiz** demek. Test için yeterli, herkese açmak için yetersiz. Herkese açmadan önce Google projesinde faturalandırmayı açmak ya da Claude'a geçmek gerekiyor. Bu karar senin.

## Bilinen sınırlar

- Testlerin bir kısmı, ana modelin günlük kotası dolduğu için en zayıf modelde (Lite) yapıldı. Ana Flash modeli genelde daha iyi Türkçe yazıyor.
- Lite model nadiren yazım hatası yapabiliyor ("karşılıklımuz" gibi).
- Canlı Vercel sitesi bu ortamdan açılamıyor. Kontrolü yerel bir Vercel kopyasıyla yaptım.
