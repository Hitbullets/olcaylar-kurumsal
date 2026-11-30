# Olcaylar Kurumsal Web Sitesi

Olcaylar Kaporta ve Boya Servisi için Türkçe, beş sayfalı ve mobil uyumlu kurumsal web sitesi. Three.js ile hazırlanan sahneler gerçek atölye fotoğraflarından ayrı bir konsept katmanı olarak çalışır.

## Sayfalar

- `index.html` — ana sayfa
- `hizmetler.html` — hizmetler ve iletişim bağlantıları
- `hakkimizda.html` — işletme tanıtımı
- `atolye.html` — Olcaylar'ın sağladığı gerçek atölye fotoğrafları
- `iletisim.html` — telefon, WhatsApp, adres ve çalışma saatleri

## Yerel önizleme

Bu klasörde bir terminal açıp `python -m http.server 4173` komutunu çalıştırın. Ardından `http://localhost:4173` adresini açın.

## Yönetici paneli

`admin/index.html` adresindeki yetkili giriş ekranı Supabase Auth ile çalışır. Yetkili panel; site metinlerini, hizmet açıklamalarını ve fiyatlarını, görünürlük durumunu ve atölye görsellerini düzenler. İçerik değişiklikleri `site_settings`, `services` ve `site_media` tablolarına kaydedilir; fotoğraflar `site-media` deposunda saklanır.

İlk yetkili hesap henüz oluşturulmadı. Dağıtım tamamlanınca özel kurulum tablosunda tanımlı e-posta adresinin sahibi panelden kendi şifresini belirleyip e-posta doğrulamasını tamamlar. Kurulum ve güvenlik notları için `ADMIN-SETUP.md` dosyasına bakın.

## İçerik sınırları

Telefon, adres, çalışma saatleri ve hizmet başlıkları doğrulanmış bilgilere dayanır. Fiyatlar araç incelenmeden sabitlenmez. Doğrulanmamış yorum, garanti, sertifika, teknik ölçüm veya onarım sonucu iddiası eklenmez.
