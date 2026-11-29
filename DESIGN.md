# Olcaylar Tasarım Sistemi

## Yön

Grafit yüzeyler, amber vurgular, yerel tipografi ve Olcaylar'ın gerçek atölye fotoğrafları temel kimliktir. Kullanıcının yeni yönüyle ana sayfa, Three.js ile çalışan dekoratif bir otomotiv formu ve yüzey boyunca kayan ışık taramasıyla daha sinematik hale gelir. Diğer sayfalar aynı WebGL dilini metalik bir yüzey hareketiyle sürdürür. 3D model konsept görselidir; Olcaylar'ın gerçek aracı veya hizmet sonucu olarak sunulmaz.

## Renk ve tipografi

- Zemin: koyu grafit ve siyaha yakın tonlar
- Vurgu: amber; WebGL yüzeylerinde yansıma ve tarama ışığı
- Metin: açık gri/beyaz; ikincil metin düşük kontrastı korumayacak şekilde test edilir
- Başlık: yerel Cossette Titre
- Metin: yerel Albert Sans
- Teknik etiketler: yerel JetBrains Mono
- Renk ve font kararları mevcut sitedeki kurumsal kimliği sürdürür; jenerik palet veya dış font yüklemesi eklenmez

## Hareket

- Three.js r187, ana sayfada prosedürel 3D araç silueti ve yavaş kamera/parallax hareketi çizer.
- Hizmet, hakkımızda, atölye ve iletişim sayfaları aynı sahne yaklaşımını dalga formunda bir metalik yüzeyle sürdürür.
- Işık taraması ve yüzey dalgası akıcı ve sürekli çalışır; içerik, CTA ve gerçek fotoğraflar okunabilir kalır.
- WebGL yalnız görünür sahnede çalışır; sekme gizlendiğinde veya sahne ekrandan çıktığında animasyon durur.
- prefers-reduced-motion etkinse sahne tek karede kalır; Three.js yüklenmezse dekoratif CSS ve gerçek fotoğraf görünür kalır.
- Mobilde piksel yoğunluğu ve sahne ölçüsü düşürülür; uzun tam ekran kaydırma veya otomatik video eklenmez.
- Bölüm metinleri kısa görünürlük geçişlerini korur. Bir görünümde bir ana hareket odağı kullanılır.

## Yerleşim

- Beş sayfa ve her sayfada aynı gezinme düzeni
- Ana sayfada gerçek atölye fotoğrafı ile 3D sahne birlikte kullanılır
- Alt sayfalarda başlık metni ve hafif WebGL yüzeyi iki kolonlu, mobilde tek kolonlu akışta yer alır
- Telefona ve WhatsApp'a görünür bağlantılar
- Mobilde alt sabit iletişim şeridi ve dokunmaya uygun kontroller
- Atölye fotoğrafları gerçek dosyalardan; örnek görsel veya harita ekran görüntüsü kullanılmaz

## İçerik sınırları

Yalnız doğrulanmış adres, telefon, çalışma saatleri ve altı hizmet adı kullanılır. Doğrulanmamış fiyat, yorum, garanti, teknik ölçüm, sertifika, ekipman veya onarım sonucu iddiası eklenmez. Üç boyutlu sahne konsept anlatımıdır; gerçek atölye fotoğrafının yerine geçmez.

## İçerik dili

- Başlıklar hizmeti ve konumu açıkça söyler; düğmeler kullanıcıya bir sonraki adımı belirtir.
- Fiyatın araç fiziki olarak incelendikten sonra netleştiği sade bir dille anlatılır.
- Gerçek atölye fotoğrafları ile 3D konsept görseli ayrı etiketlenir.
- Metinlerde yalnızca Olcaylar için doğrulanmış hizmetler, iletişim bilgileri, adres ve saatler kullanılır.

## Three.js hareket düzeni

- Araç formu, ışık kaydırması, yörünge halkaları ve kamera aynı tek render döngüsünde akar.
- Sayfa kaydırması kamera mesafesini ve araç açısını yumuşakça etkiler; ince fare hareketi sahneye küçük bir paralaks ekler.
- Mobilde daha düşük piksel yoğunluğu ve daha az yüzey geometrisi kullanılır.
- Sahne ekrandan çıkınca veya sekme gizlenince render durur; hareket azaltma tercihi tek kare gösterir.
- Dışarıdan video veya ikinci bir animasyon döngüsü eklenmez.
