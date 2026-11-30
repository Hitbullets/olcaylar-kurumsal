# Olcaylar Kurumsal Tasarım Sistemi

## 1. Görsel yön ve atmosfer

Olcaylar'ın kaporta ve oto boya atölyesini güven veren, çağdaş ve teknik bir dille anlat. Görsel dil koyu grafit yüzeyleri, tek amber marka vurgusunu, yerel font dosyalarını, gerçek atölye fotoğraflarını ve ölçülü otomotiv arayüz ayrıntılarını bir araya getirir. Yoğunluk 4/10, asimetri 7/10, hareket 7/10'dur. Ana sayfa sinematik; hizmet, hakkımızda, atölye ve iletişim sayfaları aynı dili daha sakin bir ritimle sürdürür.

Three.js sahneleri görsel konsepttir. Gerçek bir aracı, onarım sonucunu, atölye ekipmanını veya doğrulanmış hizmet kanıtını temsil ediyormuş gibi sunulmaz. Gerçek fotoğraflar her zaman gerçek atölye görüntüsü olarak etiketlenir. Okunabilir içerik, iletişim düğmeleri ve gerçek fotoğraflar hareketli sahnenin önünde net kalır.

## 2. Renk paleti ve rolleri

- **Grafit Zemin** (`#090A0B`) — ana sayfa tuvali; saf siyah kullanma.
- **Koyu Yüzey** (`#101214`) — gezinme, alt bilgi ve ikincil paneller.
- **Yükseltilmiş Yüzey** (`#171A1C`) — içerik grupları ve yüzey katmanları.
- **İkinci Yüzey** (`#1E2224`) — sınırlı derinlik farkı gereken öğeler.
- **Yapısal Çizgi** (`#2B2E30`) — bölücü ve düşük kontrastlı kenarlık.
- **Açık Metin** (`#F3F2EE`) — ana başlıklar ve birincil metin.
- **İkincil Metin** (`#B0B2B3`) — gövde metni; gerçek kontrastı koru.
- **Amber Marka Vurgusu** (`#FFBD00`) — logo ile uyumlu tek vurgu rengi; CTA, aktif bağlantı ve sahne ışığı için küçük alanlarda kullan. Marka amberini başka renkle değiştirme.

Mor veya mavi neon, ikinci bir parlak vurgu rengi, ışıklı dış gölge, geniş gradyan metni ve gökkuşağı tonlu yüzeyler kullanma. Amber ışığı sahne içinde kontrollü yansıma olarak tut; uzun gövde metnini amber yapma.

## 3. Tipografi

- **Başlık:** Yerel `Cossette` fontu; kısa, büyük harfli başlıklarda kullan. Başlık ölçeğini `clamp()` ile ekrana uyarla; satır aralığı sıkı, harf aralığı kontrollü olsun.
- **Gövde:** Yerel `Albert Sans`; rahat satır aralığı ve yaklaşık 65ch üst genişliği kullan.
- **Teknik etiket ve metadata:** Yerel `JetBrains Mono`; küçük punto, seyrek harf aralığı ve kısa metinler.
- Font dosyaları `assets/fonts/` içinden yüklenir. `Inter` veya genel serif kullanma; admin arayüzünde serif kesinlikle kullanma.

Fiyat, telefon, çalışma saati, adres ve hizmet adlarında yalnız doğrulanmış içerik göster. Fiyat verilmemiş hizmete uydurma fiyat, indirim, puan, istatistik, referans veya müşteri yorumu ekleme.

## 4. Bileşen görünümü ve davranışı

- **Düğmeler:** Kare köşeli, dokunma alanı en az 44px; birincil düğme amber, ikincil düğme koyu zemin ve çizgili. Basılı durumda kısa `transform` tepkisi kullan; neon parıltı ekleme.
- **Hizmet listesi:** Altı hizmeti numaralı, tek-açık öğeli `details` akordeonunda göster. Başlık, açıklama, isteğe bağlı fiyat ve görünürlük yönetici panelinden gelen değerlerle güncellenir; fiyat yoksa fiyat alanı gizlenir.
- **Gezinme:** Beş sayfanın tamamında aynı sıra ve adlar kullan: Ana Sayfa, Hizmetler, Hakkımızda, Atölye, İletişim. Masaüstünde yatay menü; mobilde klavye ile erişilebilir menü düğmesi.
- **İletişim:** Telefon ve WhatsApp bağlantıları kolay bulunur. Mobil sabit iletişim düğmeleri güvenli alan boşluğunu (`env(safe-area-inset-bottom)`) korur.
- **Form alanları:** Alan etiketi üstte, hata veya sonuç metni alanın hemen altında. Odak göstergesi amber ve görünür olmalı.
- **Galeriler:** Yalnız sağlanan gerçek atölye fotoğrafları; metinli açıklama, klavye erişimli büyütme ve belirgin kapatma davranışı.
- **Yükleme/hata/boş durumları:** Yerleşimi koruyan iskelet veya net satır içi mesaj; anlamsız sonsuz spinner ve boş “yakında” kartları kullanma.

## 5. Yerleşim ve beş sayfanın amacı

- İçerik en çok `1320px`; yatay kenar boşluğu `clamp(20px, 5vw, 76px)`.
- Hero asimetrik, sola hizalı ve ayrı içerik bölgeli olsun. Metin, CTA ve sahne birbirinin üstüne binmesin.
- Mobil kesim noktası `820px`; çok kolonlu içerik tek kolona iner. Yatay kaydırma oluşmaz, sayfa en az 320px genişlikte kullanılabilir.
- Başlıklar `clamp()` ile ölçeklenir; metin ve düğmeler taşmadan sarılır. Görsel alanları kendi ölçülerini korur.
- **Ana Sayfa:** Kaporta/oto boya, Eskişehir konumu, telefon ve WhatsApp CTA'sı; 3D konsept sahnesi ile gerçek atölye fotoğrafı görsel olarak ayrıdır.
- **Hizmetler:** Olcaylar'ın doğrulanmış altı hizmeti, açılır kapsam metni ve fiyat için doğrudan iletişim yolu.
- **Hakkımızda:** Doğrulanmış işletme bilgileri ve atölye fotoğrafları; doğrulanmamış deneyim yılı veya uzmanlık iddiası yok.
- **Atölye:** Gerçek atölye fotoğraflarını açıklamalı galeri olarak sunar.
- **İletişim:** Doğrulanmış telefon, adres, çalışma saatleri, harita bağlantısı ve açık iletişim CTA'sı.

## 6. Hareket ve etkileşim

- Ana sayfada tek Three.js sahnesi prosedürel otomobil formunu, yavaş kamera hareketini, yörünge çizgilerini ve hareketli ışığı tek render döngüsünde birleştirir. Gerçek atölye fotoğrafları katmanlı çerçevelerde ayrı gösterilir.
- Hizmetler ve Atölye sayfalarında metalik dalga formu; Hakkımızda ve İletişim sayfalarında orbital O monogramı düşük yoğunlukta hareket eder. Görünen alanda kaydırma ve masaüstü işaretçi paralaksı uygulanır; sahne dışındayken ve sekme gizliyken render durur.
- Hareketi `transform` ve `opacity` ile sınırla. Sürekli `top`, `left`, `width` veya `height` animasyonu, paralel render döngüsü, otomatik video veya kullanıcıyı içerikten uzaklaştıran parçacık yağmuru ekleme.
- Düğme ve menü geçişlerinde mevcut `cubic-bezier(.2,.75,.25,1)` ritmini koru. Liste girişlerini kısa, hafif kademeli geçişlerle göster; tüm içerik görünürlük animasyonu bitene kadar gizlenmez.
- `prefers-reduced-motion: reduce` açıkken animasyonları durdur, sahneyi sabit veya CSS yedeğiyle göster. WebGL yüklenemezse gerçek içerik ve fotoğraflar kullanılabilir kalır.
- Mobilde piksel yoğunluğu ve geometriyi düşür; pil, ısı ve kaydırma performansını gözet.

## 7. Kesinlikle kullanma

- Gerçek olmayan adres, telefon, fiyat, çalışma saati, yorum, garanti, sertifika, sonuç, ekipman veya istatistik.
- Gerçek atölye fotoğrafını temsili 3D sahneyle karıştıran açıklama.
- Saf siyah, neon mor/mavi, amber dışındaki ikinci vurgu rengi, parlak dış gölge veya büyük gradyan başlık.
- `Inter`, genel serif font, emoji, özel fare imleci veya jenerik İngilizce SaaS metni.
- Üç eşit yatay kart kolonu, ortalanmış jenerik hero, anlamsız scroll çağrısı, mobilde yatay taşma veya üst üste binen metin.
- Hareket azaltma ayarını yok sayan efekt, sürekli çalışan ekran dışı WebGL, yinelenen animation loop veya sahte atölye görseli.
