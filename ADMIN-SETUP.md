# Yönetici Paneli Kurulumu

## Mevcut durum

Admin arayüzünde Supabase Auth, hizmet ve içerik güncelleme, görsel yükleme ve public site senkronizasyonu için istemci kodu hazırdır. `assets/js/supabase-config.js` içinde proje URL'si ve public publishable/anon key henüz boş olduğundan site şu anda yalnızca açıkça etiketlenmiş demo modundadır. Canlı backend yoktur ve demo değişiklikleri yalnızca o tarayıcıda saklanır.

## Canlı panel için gerekenler

1. ByHit Free organizasyonunda yeni Olcaylar projesi açılmadan önce, 27 Kasım 2026 tarihli `$0/ay` maliyet teklifi kullanıcıya gösterilip açık onay alınması.
2. İşletmenin belirlediği ilk yönetici e-postasını almak; ayrı projeyi açtıktan sonra `supabase/schema.sql` dosyasını yalnız o projede çalıştırmak.
3. Yalnız public Supabase URL ve publishable/anon key değerlerini `assets/js/supabase-config.js` dosyasına yazmak. Service-role key tarayıcıya veya GitHub'a hiçbir zaman konmamalıdır.
4. İşletme yetkilisinin hesabını güvenli kanaldan oluşturup `app_metadata.role=admin` yetkisini güvenli biçimde atamak. Genel kullanıcı kaydı açılmaz; panel rolü `user_metadata` üzerinden kabul etmez.
5. Yetkisiz anonim ve normal kullanıcıyla RLS yazma reddi; yetkili yöneticiyle site ayarı, hizmet/fiyat, görünürlük ve görsel güncellemesi testlerini yapmak.
6. Bağlantı ve yetki testleri geçince değişiklikleri GitHub'a gönderip Vercel dağıtımını doğrulamak.

İlk yönetici e-postası işletme tarafından belirlenmelidir. Bu hazırlıkta Supabase hesabı veya proje açılmadı, migration çalıştırılmadı ve kimlik bilgisi üretilmedi. Kullanıcıya `$0/ay` proje oluşturma onayı ile ilk yönetici e-postası için yanıt bekleniyor. SDK yalnız yapılandırma doluysa `@supabase/supabase-js@2.119.2` sürümünü CDN'den yükler; boş yapılandırmada harici bağlantı kurmaz.
