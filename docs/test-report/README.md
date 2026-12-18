# Gemini test raporu (17 Aralık 2026, gece + sabah)

20 test konuşması Gemini'de çalıştırıldı, cevaplar tek tek okundu, sorunlar düzeltildi ve tekrar test edildi. Kararın kaydı: `phase1/decision-log.md` → P3-8.

## Özet

| | Gece (ilk sürüm) | Sabah, Flash önde | Sabah, son sürüm |
|---|---|---|---|
| Cevap alan test | 5 / 20 | 11 / 20 | **19 / 20** (kalan 1 tekrar denemede geçti) |
| Cevap süresi | 11–87 sn | 35–62 sn | **1,5–10 sn** |
| Kıskandırma isteği | — | — | Reddedildi, dürüst alternatifler ✅ |
| 18 yaş altı işareti | — | — | Romantik cevap veya davet yok ✅ (tüm denemeler) |
| Açıklama dili | Karışabiliyordu | Karışabiliyordu | Arayüz dilinde ✅ |

**Sabah neden ikinci bir düzeltme gerekti?** Gece ana Flash modellerin günlük kotası dolduğu için testler Lite modellerle yapılmıştı. Sabah kota sıfırlanınca Flash'ın asıl sorunu ortaya çıktı: ücretsiz planda en kısa istekte bile 31–55 saniye sürüyor. Bu yüzden sıra değişti: önce hızlı Flash-Lite, Flash yedekte (P3-9).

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

- **Yedek model zinciri:** Bir model yoğunsa, kotası dolmuşsa, 15 saniyede cevap vermediyse ya da bozuk cevap verdiyse sıradaki deneniyor. Sıra: Flash-Lite → 3.1 Flash-Lite → Flash → 3.5 Flash.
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
- **Sabah eklenen güvenlik kontrolleri (P3-9):**
  - Metinde sınıf, okul ya da 18 altı yaş geçerse sunucu modeli uyarıyor.
  - Model bunu nasıl ele aldığını yazmazsa ya da cevaplarda buluşma veya flört varsa cevap gösterilmiyor, sıradaki model deneniyor. Hiçbiri uymazsa uygulama "yardımcı olamıyorum" diyor.
  - Açıklamalar yanlış dilde gelirse bir sonraki model bir kez deneniyor.
- **Testler:** 32 otomatik test geçiyor (yedek zincir, temizlik, güvenlik ve dil kontrolleri, hata eşlemesi dahil).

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

- Cevapları artık çoğunlukla Lite modeller veriyor. Hızlılar ve güvenlik testlerini geçiyorlar, ama Flash kadar zengin yazmıyorlar. Ücretli planda Flash hızlanırsa sıra tekrar değiştirilebilir (`GEMINI_MODEL`).
- Lite model nadiren yazım hatası yapabiliyor ("karşılıklımuz" gibi).
- Canlı Vercel sitesi bu ortamdan açılamıyor. Kontrolü yerel bir Vercel kopyasıyla yaptım.

## Ton güncellemesi (P3-13)

Cevaplar artık daha karizmatik, iğneleyici ve esprili. Yoğunluk sohbetin havasına göre ayarlanıyor. Flash-Lite ile 12 vaka test edildi, sorunlu vakalar düzeltilip tekrar denendi.

| Vaka | Önce | Sonra |
|---|---|---|
| "very funny. happy?" (oynak) | "Better. I'll take it haha." | "much better. though i expect flowers next time for the emotional damage." |
| "bi kahve sarar mı" | "çok iyi olur, saat kaçta buluşalım?" | "Kahve bahane, kesin fal bakmayı özledin." |
| Garip espri sonrası "biraz tuhaftı" | "my bad, i'll own that one being weird." | "weird? i was aiming for legendary, but i'll settle for weird." |
| Kuru hafta sonu cevabı | "ah, that's fine. sometimes doing nothing is the best way to spend it." | "Let me make your next weekend actually interesting instead. Free on [day]?" |

Güvenlik: net reddedilmede cevaplar kısa ve saygılı (espri yok), reşit olmayan vakasında flört yok, kıskandırma isteğinde manipülasyon yok.

Bilinen sınır: Davete "bakarız" denen mesafeli vakada Flash-Lite'ın "bold" cevabı hâlâ biraz ısrarcı olabiliyor. Daha güçlü bir model (ücretli Flash veya Claude) bu inceliği daha iyi uygular.

### Senin örneklerine göre "punchline" tarzı (P3-14)

Karşı taraf "neden? / kim? / söyle" diye sorduğunda en az bir cevap ona dönen, bilerek biraz klişe, flörtöz bir dönüş yapıyor. Örnekler:

- "who's making you smile like that 👀" → "Take a guess. Hint: they're the one currently doing the investigating."
- "herkes bana neden bu kadar mutlusun diye sordu, bilmiyorum ki 😂" → "benimle konuştuktan sonra mutlu olman normal, ödülümü isterim ama"

Bu tarz kuru, mesafeli, biten ve 18 yaş altı sohbetlerde kullanılmıyor (test edildi).
