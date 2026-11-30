# Yönetici Paneli Kurulumu

## Hazırlanan durum — 30 Kasım 2026

- Olcaylar için ayrı `olcaylar-kurumsal` Supabase projesi Frankfurt (`eu-central-1`) bölgesinde, ByHit Free organizasyonunda çalışıyor. Proje durumu `ACTIVE_HEALTHY`; oluşturma teklifi `$0/ay` idi. Kullanım ve sağlayıcı fiyatları zamanla değişebilir.
- İlk `olcaylar_initial_admin_content`, `olcaylar_policy_performance_hardening` ve `olcaylar_rls_initplan_optimization` migration'ları uygulandı. `site_settings`, `services`, `site_media` ve `admin_bootstrap` tabloları; RLS kuralları, tek kullanımlık yönetici kurulum trigger'ı ve `site-media` görsel deposu hazır.
- İlk yöneticiye izin veren e-posta yalnız `public.admin_bootstrap.allowed_email` alanında durur; kaynak kodunda, GitHub'da ve public görünümde yoktur. İlk yönetici hesabı henüz oluşturulmadı.
- Supabase Auth'ta e-posta doğrulaması ve e-posta girişi açık. Varsayılan Site URL'si `https://olcaylar-kurumsal.vercel.app`; izinli e-posta dönüş adresi `https://olcaylar-kurumsal.vercel.app/admin/index.html` olarak ayarlandı.
- Public proje URL'si ve `sb_publishable_...` anahtarı `assets/js/supabase-config.js` içinde kullanılır. Bu anahtarın tarayıcıda bulunması normaldir; service-role veya başka gizli anahtar istemciye eklenmez.

## İlk yönetici hesabını etkinleştirme

1. Kaynak değişikliklerini GitHub `main` dalına gönderip Vercel dağıtımının `READY` olduğunu doğrulayın.
2. `https://olcaylar-kurumsal.vercel.app/admin/index.html` adresini açın. İlk kurulum formu, veritabanındaki kurulum izni açık olduğu sürece görünür.
3. Kurulum tablosunda tanımlı yetkili e-posta adresinin sahibi kendi şifresini oluşturup doğrulama e-postasını kendi gelen kutusundan açar. Şifre veya doğrulama bağlantısı sohbetten paylaşılmaz.
4. Doğrulama tamamlandıktan sonra aynı giriş ekranından oturum açın. Yetkili rolü yalnız e-posta doğrulanınca atanır ve ilk kullanımla kurulum kapanır.
5. Yönetici oturumunda bir metin, hizmet/fiyat, görünürlük ve görsel değişikliğini deneyip sitenin güncellendiğini doğrulayın; anonim veya yetkisiz oturumların yazma yapamadığını kontrol edin.

## Güvenlik ve veri kuralları

- `admin_bootstrap` tablosunda RLS açıktır. Tarayıcı yalnız `id` ve `completed_at` alanlarını okuyabilir; izinli e-posta sütununa erişemez. `admin_bootstrap_status` görünümü yalnızca kurulum durumunu verir ve `security_invoker` kullanır.
- Auth trigger'ı yalnız tanımlı e-posta için hesap açılmasına izin verir; doğrulanmamış kullanıcıya yönetici rolü verilmez. İlk doğrulamada kurulum atomik olarak kapatılır.
- Panel ve RLS yetki kontrolü, kullanıcının değiştirilebilir `user_metadata` alanı yerine Supabase `app_metadata.role=admin` claim'ini kullanır.
- Ziyaretçiler içerik okuyabilir; yalnız yönetici claim'i bulunan oturumlar içerik güncelleyebilir ve görsel yükleyebilir. Görsel deposu JPEG, PNG ve WebP kabul eder; dosya sınırı 8 MB'dir.
- Hizmet fiyatı isteğe bağlıdır. Boş bırakıldığında site iletişim bağlantısı gösterir. Fiyat, araç fiziki olarak incelendikten sonra belirlenir.
