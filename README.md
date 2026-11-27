# Olcaylar Kurumsal Web Sitesi

Olcaylar Kaporta ve Boya Servisi için Türkçe, beş sayfalı kurumsal web sitesi arayüzü.

## Sayfalar

- `index.html` — ana sayfa
- `hizmetler.html` — hizmet listesi ve bilgi bağlantıları
- `hakkimizda.html` — işletme ve hizmet kapsamı
- `atolye.html` — sağlanan gerçek atölye fotoğrafları
- `iletisim.html` — telefon, WhatsApp, adres ve çalışma saatleri

## Yerel önizleme

Bu klasörde bir terminal açıp `python -m http.server 4173` komutunu çalıştırın. Ardından `http://localhost:4173` adresini açın.

## İçerik kaynağı

Telefon, adres, çalışma saatleri ve altı hizmet başlığı proje kaynaklarındaki işletme kartı ve kullanıcı tarafından verilen bilgilerle sınırlıdır. Fiyat, garanti, yorum, sertifika, teknik ölçüm ve atölye ekipmanı iddiaları eklenmemiştir. Görseller Olcaylar'ın sağladığı atölye fotoğraflarıdır.

## Yönetici paneli

Sitede yetkili yönetici paneli bağlantısı tasarım kapsamındadır. Güvenli oturum açma, içerik kaydı ve görsel yükleme için Supabase projesi ile yetkili yönetici hesabı gerekir. Bu klasörde Supabase proje URL'si veya anahtarı bulunmadığından canlı panel bağlantısı tamamlanmış sayılmaz.

