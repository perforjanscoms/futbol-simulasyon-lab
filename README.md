# Futbol Simülasyon Laboratuvarı

Herkese açık takım havuzunda listelenen isimlerle hazırlanmış, bağımsız ve mobil uyumlu futbol karşılaştırma/simülasyon uygulaması. Kaynak sitenin kodu, markası veya kapalı algoritması kopyalanmamıştır.

## Kapsam
- 446 kulüp takımı ve 209 milli takım (toplam 655 kayıt).
- Takım adıyla arama, kulüp/milli takım filtreleri ve ev/deplasman eşleşmesi.
- Takım bazında düzenlenebilir rating, hücum, savunma, form, iç saha etkisi, yorgunluk, istikrar, moral ve motivasyon profilleri.
- Rating, saha etkisi, form, yorgunluk ve mental göstergelerle ayarlanan negatif binom gol modeli üzerinden 1-X-2, beklenen gol, 2.5 üstü ve en olası skor tahminleri. İstikrar seviyesi düşük takımlarda skor dağılımı daha değişken olur.
- 20.000 deterministik istatistik senaryosundan türetilen örnek maç istatistikleri.
- Takım profillerini tarayıcıda saklama; JSON/CSV içe ve JSON dışa aktarma.

## Takım gücü ve model verileri
- Avrupa kulüpleri için [beyondELO](https://beyondelo.com/developers) açık kulüp Elo CSV'si (CC BY 4.0) her Pages dağıtımında alınır; GitHub Actions her gün yeniden yayınlar.
- Milli takımlar için [World Football Elo Ratings](https://eloratings.net) verisini temel alan [WorldCupElo açık sıralama akışı](https://worldcupelo.com/api/rankings) kullanılır.
- Her iki veri kümesinde bulunmayan takımlarda 1500 varsayılan rating kullanılır. Sonuç ekranı her iki takımın rating puanını ve kaynağını açıkça gösterir; eşleşme için kaynak puanı bulunmayan takımların sonuçları gerçek ölçülmüş güç olarak yorumlanmamalıdır.
- API-Football anahtarı girildiğinde seçili iki takımın son 5 tamamlanmış karşılaşmasından form, moral, yorgunluk, istikrar, hücum ve savunma profili ayrıca güncellenebilir.
- Model çıktıları istatistiksel tahmindir; kesin skor veya bahis garantisi değildir.

## Yerelde çalıştırma
Tarayıcıda dosyaya çift tıklamak yerine klasörü bir statik web sunucusuyla açın. Örneğin Python kuruluysa:
```bash
python -m http.server 8000
```
Ardından `http://localhost:8000` adresini açın.

## GitHub Pages
Uygulama, depodaki `.github/workflows/pages.yml` iş akışıyla GitHub Pages'e dağıtılır. İlk yayın için GitHub deposunda **Settings → Pages → Build and deployment → Source** alanını **GitHub Actions** olarak seçin. Sonrasında `main` dalına gönderilen her güncelleme otomatik yayınlanır; isterseniz **Actions → Deploy static site to GitHub Pages → Run workflow** yoluyla elle de başlatabilirsiniz.

**Canlı adres:** https://perforjanscoms.github.io/futbol-simulasyon-lab/

## Dosyalar
- `index.html`: uygulama arayüzü
- `style.css`: masaüstü ve mobil tasarım
- `app.js`: takım arama, model ve simülasyon
- `teams.json`: 655 takımlık isim havuzu
- `.nojekyll`: GitHub Pages için statik yayın işareti


## Canlı maç verisi (API-Football)
Canlı skor ve günün fikstürü, API-Football v3 üzerinden alınabilir. Ayrıca seçili iki takımın son 5 tamamlanmış karşılaşması çekilerek form, moral, maç aralığına dayalı yorgunluk, gol farkı değişkenliğine dayalı istikrar ve son maç gollerinden türetilmiş hücum/savunma katsayıları profile işlenebilir.

1. [API-Football hesabı oluşturun](https://dashboard.api-football.com/register) ve ücretsiz API anahtarınızı alın.
2. Uygulamanın **Gerçek maç akışı** bölümüne anahtarı girip kaydedin.
3. **Canlı maçları getir** veya **Bugünün fikstürü** düğmesine basın. Canlı maç kartındaki **Eşleşmeye aktar** düğmesi takımları simülatör seçimine taşır.
4. İsterseniz otomatik yenilemeyi açın. Varsayılan aralık 30 dakikadır; ücretsiz plan kotasını korumak için otomatik yenileme kapalı gelir.

API-Football'ın ücretsiz planı günlük 100 istektir. Sağlayıcı fikstür uç noktasını canlı maçlarda yaklaşık 15 saniyede bir günceller; fakat bu uygulama ücretsiz kotayı korumak için 30 dakikalık otomatik yenileme sunar. İstek kotası API yanıtından okunabiliyorsa uygulamada gösterilir.

**Güvenlik ve kapsam:** API anahtarı GitHub dosyalarına yazılmaz; bu tarayıcının `localStorage` alanında tutulur ve API'ye doğrudan bu tarayıcıdan gönderilir. Anahtarı sohbet içinde paylaşmayın. API-Football panelinde mümkünse kullanım alanını uygulamanın alan adıyla sınırlandırın. Bu canlı mod şu anda gerçek skor/fikstür akışını gösterir ve eşleşmeyi simülatöre taşır; canlı maçın dakika/skor bilgisini tam maç gol modeline otomatik katmaz. Model tahminleri ayrı bir simülasyon hesabıdır, canlı skor kaynağının tahmini değildir.


## Basketbol / NBA simülatörü ve sanal bahis laboratuvarı

Yeni **Basketbol / NBA** modülü futbol simülatörünü kaldırmaz; aynı uygulamaya ikinci bir spor motoru olarak eklenir.

- NBA için 30 takım, ayrıca Beşiktaş'ın da eklendiği EuroLeague ve Türkiye BSL için düzenlenebilir örnek takım havuzları bulunur. Özel takım havuzuna kullanıcı kendi takımlarını ekleyebilir.
- Her takımın güç puanı, hücum ve savunma verimliliği, tempo, form, yorgunluk, dinlenme, üç sayı yüzdesi, ribaund, iç saha avantajı ve istikrar parametreleri düzenlenebilir; değerler tarayıcıda saklanır.
- Motor, dört çeyrek skorlarını ve beraberlik halinde uzatmayı Monte Carlo yaklaşımıyla 20.000 kez örnekler. Galibiyet olasılıkları, beklenen skor, ilk yarı, çeyrek, toplam sayı, handikap ve takım istatistiği çıktıları üretir.
- **Bahis Laboratuvarı** bölümünde maç sonucu, sayı handikapı, maç toplamı, ilk yarı toplamı ve takım toplamı pazarları incelenir. Kullanıcı ondalık oranı ve sanal tutarı kendisi girer; model olasılığı, oranın ima ettiği olasılık, adil oran, edge, beklenen değer ve teorik çeyrek-Kelly büyüklüğü hesaplanır.
- Sanal bahis geçmişi ve 1.000 birim başlangıç bakiyesi tarayıcıda saklanır. Bahisler sonradan kazandı/kaybetti/iade olarak işaretlenebilir; bakiye buna göre güncellenir.
- Modül gerçek para kabul etmez, ödeme/bahis şirketi bağlantısı kurmaz ve otomatik bahis oynatmaz.

### Basketbol modeli: veri ve sınırlamalar

Takım profilleri nötr, düzenlenebilir başlangıç değerleriyle açılır; takım isimleri güncel kadro, sezon performansı veya sakatlık verisi olarak yorumlanmamalıdır. Kadro, oyuncu dakikası, sakatlık, seyahat, son maç formu ve güncel oran akışı otomatik alınmaz. Gerçek bir maçı değerlendirmeden önce takım parametrelerini doğrulanmış ve güncel verilerle güncelleyin. EuroLeague ve Türkiye BSL listeleri örnek havuzlardır; sezon içi katılım ve takım isimleri değişebilir.

Basketbol çıktıları varsayımlara dayalı istatistiksel senaryolardır; kesin skor, kazanç veya bahis tavsiyesi değildir. Bahis oranları kullanıcı tarafından elle girilir. Edge ve beklenen değer hesapları modelin doğru kalibre edildiğini kanıtlamaz; Kelly yalnızca teorik bir sermaye yönetimi göstergesidir.

### Yeni dosyalar

- `basketball.js`: basketbol simülasyon motoru, takım profilleri, oran analizi ve sanal kupon geçmişi
- `basketball.css`: basketbol ve bahis modüllerinin masaüstü/mobil arayüzü


### NBA takım ratingleri ve tek maç skoru düzeltmesi · 9 Aralık 2026

- NBA'deki 30 takım için takım başına aynı nötr profil yerine ayrı başlangıç hücum, savunma ve güç ratingleri tanımlandı. Başlangıç snapshot'ı 2026-27 sezonu için 8 Aralık 2026 tarihine kadar yayımlanan Pascal Institute rating tablosuna dayanır: https://www.pascalinitiative.com/nba/ratings/
- Rating kaynağı 100'ü lig ortalaması kabul eden rakip ayarlı hücum/savunma ve genel rating değerlerini yayımlar. Uygulama bu değerleri kendi sayı simülasyonu ölçeğine dönüştürür. Resmî NBA.com takım hücum/savunma rating sayfası ayrıca sezon içi takım verilerini gösterir: https://www.nba.com/stats/teams/offense-and-defense-ratings
- Kullanıcının daha önce değiştirdiği takım profili değerleri, varsayılan nötr değerlerden farklıysa sezon snapshot'ına geçiş sırasında korunur. Kullanıcı takım profilini sonradan dilediği gibi düzenlemeye devam edebilir.
- Sonuç kartı artık her çalıştırmada Monte Carlo havuzundan rastgele seçilmiş tek bir sanal maç skorunu gösterir. 20.000 simülasyonun beklenen ortalama skoru ayrı bir satırda kalır; bu nedenle ortalama skorun her çalıştırmada çok az değişmesi tek maç sonucunun sabit olduğu anlamına gelmez.
- Bu snapshot oyuncu kadrosu, sakatlık, ilk beş veya canlı oran verisi değildir. EuroLeague ve Türkiye BSL ekipleri örnek başlangıç profilleri olarak kalır.
