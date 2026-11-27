# Yönetici Paneli Kurulumu

## Mevcut durum

`admin/index.html` ve `admin/panel.html` yönetim arayüzü taslağıdır. Giriş doğrulaması, sunucuya içerik kaydı ve canlı sitede anlık güncelleme henüz bağlı değildir. Taslaktaki örnek değişiklikler yalnızca o tarayıcıda saklanır.

## Canlı panel için gerekenler

1. Olcaylar'a ait ayrı bir Supabase projesi oluşturulması ve maliyetinin doğrulanması.
2. `supabase/schema.sql` dosyasının yalnız bu projede çalıştırılması.
3. İşletmenin yetkilendirdiği e-posta adresiyle yönetici hesabının oluşturulması ve `app_metadata.role=admin` rolünün güvenli şekilde atanması.
4. Supabase URL ve anon key değerlerinin site yapılandırmasına eklenmesi. Service-role anahtarı tarayıcıya veya GitHub'a konmamalıdır.
5. Genel sitede ayar/hizmet verilerinin okunması; admin panelinde giriş, rol kontrolü, kaydetme, fiyat alanları ve `site-media` görsel yükleme akışının bağlanması.
6. RLS kurallarının yetkisiz anon ve normal kullanıcılarla negatif test edilmesi; yöneticiyle başarılı kayıt ve görsel güncellemenin doğrulanması.

İlk yönetici e-postası işletme tarafından belirlenmelidir. Hesap kurulmadan giriş bilgisi uydurulmaz veya paylaşılan dosyalara yazılmaz.
