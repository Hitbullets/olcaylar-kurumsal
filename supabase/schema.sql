-- Olcaylar public-site content and restricted admin writes.
-- Apply only to the dedicated Olcaylar Supabase project.

create table if not exists public.site_settings (
  id smallint primary key default 1 check (id = 1),
  hero_title text not null default 'Kaporta ve oto boya.' check (char_length(hero_title) between 2 and 80),
  home_intro text not null default 'Aracınızdaki kaporta veya boya ihtiyacını paylaşın. Hizmet kapsamı ve fiyat bilgisi için Olcaylar ile görüşün; fiyat araç incelendikten sonra netleşir.' check (char_length(home_intro) between 2 and 220),
  about_intro text not null default 'Olcaylar Kaporta ve Boya Servisi, Eskişehir Emek Mahallesi Küçük Sanayi’de hizmet verir. Hizmet kapsamı ve fiyat bilgisi için doğrudan iletişim kurabilirsiniz.' check (char_length(about_intro) between 2 and 320),
  contact_intro text not null default 'Hizmet kapsamı ve fiyat bilgisi için Olcaylar’ı arayın veya WhatsApp’tan yazın. Fiyat, araç fiziki olarak incelendikten sonra netleşir.' check (char_length(contact_intro) between 2 and 220),
  phone text not null default '0507 193 19 30' check (char_length(phone) between 7 and 32),
  address text not null default 'Emek Mahallesi, Küçük Sanayi, Uzalp Sokak No: 8, Eskişehir' check (char_length(address) between 5 and 220),
  hours text not null default 'Pazartesi – Cumartesi, 08.00 – 18.00' check (char_length(hours) between 2 and 100),
  hero_image_path text check (hero_image_path is null or char_length(hero_image_path) <= 240),
  updated_at timestamptz not null default now()
);

create table if not exists public.services (
  id text primary key check (id in ('oto-boya','kaporta-onarimi','plastik-tampon','pasta-cila','sigorta-kasko','boyasiz-gocuk')),
  title text not null check (char_length(title) between 2 and 90),
  description text not null check (char_length(description) between 2 and 320),
  price_amount numeric(12,2) check (price_amount is null or price_amount between 0 and 999999999.99),
  image_path text check (image_path is null or char_length(image_path) <= 240),
  sort_order smallint not null check (sort_order between 1 and 6),
  is_active boolean not null default true,
  updated_at timestamptz not null default now()
);

create table if not exists public.site_media (
  id text primary key check (id in ('workshop-1','workshop-2','workshop-3','workshop-4','workshop-5','workshop-6')),
  title text not null check (char_length(title) between 2 and 90),
  alt_text text not null check (char_length(alt_text) between 2 and 180),
  image_path text check (image_path is null or char_length(image_path) <= 240),
  sort_order smallint not null check (sort_order between 1 and 6),
  is_active boolean not null default true,
  updated_at timestamptz not null default now()
);

-- The first authorized email is stored only in this private database table.
-- No email or service-role credential is included in the public repository.
create table if not exists public.admin_bootstrap (
  id smallint primary key default 1 check (id = 1),
  allowed_email text not null check (allowed_email = lower(btrim(allowed_email))),
  completed_at timestamptz
);
alter table public.admin_bootstrap enable row level security;
revoke all on public.admin_bootstrap from public, anon, authenticated;

-- The sign-in page needs to know only whether setup remains open. Expose that
-- single boolean through an invoker view; never expose the allowed email.
grant usage on schema public to anon, authenticated;
grant select (id, completed_at) on table public.admin_bootstrap to anon, authenticated;
drop policy if exists "Public can read admin bootstrap status" on public.admin_bootstrap;
create policy "Public can read admin bootstrap status" on public.admin_bootstrap
  for select to anon, authenticated using (true);
drop function if exists public.olcaylar_admin_bootstrap_open();
create or replace view public.admin_bootstrap_status
with (security_invoker = true) as
  select id, (completed_at is null) as is_open
  from public.admin_bootstrap;
revoke all privileges on table public.admin_bootstrap_status from public, anon, authenticated;
grant select on table public.admin_bootstrap_status to anon, authenticated;

-- Permit only the designated address to create an auth account, and grant its
-- admin role only after Supabase confirms ownership of that email address.
create or replace function public.handle_olcaylar_admin_bootstrap()
returns trigger
language plpgsql security definer
set search_path = ''
as $$
declare
  bootstrap_email text;
  bootstrap_claimed boolean := false;
begin
  if tg_op = 'INSERT' then
    select allowed_email into bootstrap_email
    from public.admin_bootstrap
    where id = 1 and completed_at is null;

    if bootstrap_email is null
       or pg_catalog.lower(pg_catalog.btrim(new.email)) is distinct from bootstrap_email then
      raise exception using errcode = 'P0001', message = 'signups_closed';
    end if;

    if new.email_confirmed_at is not null then
      raise exception using errcode = 'P0001', message = 'admin_email_verification_required';
    end if;
    return new;
  elsif old.email_confirmed_at is not null or new.email_confirmed_at is null then
    return new;
  end if;

  update public.admin_bootstrap
  set completed_at = pg_catalog.now()
  where id = 1
    and completed_at is null
    and allowed_email = pg_catalog.lower(pg_catalog.btrim(new.email));
  bootstrap_claimed := found;

  if not bootstrap_claimed then
    raise exception using errcode = 'P0001', message = 'admin_bootstrap_closed';
  end if;

  new.raw_app_meta_data := coalesce(new.raw_app_meta_data, '{}'::jsonb)
    || pg_catalog.jsonb_build_object('role', 'admin');
  return new;
end;
$$;
revoke all on function public.handle_olcaylar_admin_bootstrap() from public, anon, authenticated;

drop trigger if exists olcaylar_admin_bootstrap_guard on auth.users;
create trigger olcaylar_admin_bootstrap_guard
  before insert or update of email_confirmed_at on auth.users
  for each row execute function public.handle_olcaylar_admin_bootstrap();

insert into public.site_settings (id) values (1) on conflict (id) do nothing;

insert into public.services (id, title, description, sort_order) values
  ('oto-boya','Oto Boya','Oto boya ihtiyacınızı paylaşın. Kapsam ve fiyat bilgisi için Olcaylar ile görüşün.',1),
  ('kaporta-onarimi','Kaporta Onarımı','Kaporta onarımı ihtiyacınızı anlatın; kapsam ve fiyat bilgisini Olcaylar ile görüşün.',2),
  ('plastik-tampon','Plastik Tampon ve Araç Aksamı Onarımı','Tampon veya araç aksamındaki onarım ihtiyacı için Olcaylar’dan bilgi alın.',3),
  ('pasta-cila','Pasta ve Cila Uygulaması','Pasta ve cila uygulaması hakkında bilgi ve fiyat için Olcaylar ile görüşün.',4),
  ('sigorta-kasko','Sigorta ve Kasko İşlemleri ile Hasar Onarımı','Sigorta ve kasko işlemleriyle ilgili hasar onarımı hakkında bilgi için Olcaylar’a ulaşın.',5),
  ('boyasiz-gocuk','Boyasız Göçük Düzeltme','Boyasız göçük düzeltme ihtiyacınızı paylaşın; kapsam ve fiyat için Olcaylar ile görüşün.',6)
on conflict (id) do nothing;

insert into public.site_media (id, title, alt_text, sort_order) values
  ('workshop-1','Atölyede araç hazırlığı','Olcaylar atölyesinde kaporta ve boya işlemi için hazırlanan araç',1),
  ('workshop-2','Atölyeden araç görünümü','Olcaylar atölyesinde bulunan bir araç',2),
  ('workshop-3','Kaporta detayı','Araç kaporta detayından gerçek fotoğraf',3),
  ('workshop-4','Yüzey hazırlığı','Araç yüzey hazırlığından gerçek fotoğraf',4),
  ('workshop-5','Ön aksam çalışması','Olcaylar atölyesinde ön aksam çalışması',5),
  ('workshop-6','Atölye dış görünümü','Olcaylar atölyesinin dış görünümünden gerçek fotoğraf',6)
on conflict (id) do nothing;

alter table public.site_settings enable row level security;
alter table public.services enable row level security;
alter table public.site_media enable row level security;

-- Keep Data API grants aligned with the RLS policies below. Public visitors
-- can read content; signed-in users receive UPDATE only, with RLS limiting
-- writes to the Olcaylar admin claim.
revoke all privileges on table public.site_settings, public.services, public.site_media
  from public, anon, authenticated;
grant select on table public.site_settings, public.services, public.site_media
  to anon, authenticated;
grant update on table public.site_settings, public.services, public.site_media
  to authenticated;

drop policy if exists "Public can read site settings" on public.site_settings;
create policy "Public can read site settings" on public.site_settings
  for select to anon, authenticated using (true);

drop policy if exists "Olcaylar admins can update site settings" on public.site_settings;
create policy "Olcaylar admins can update site settings" on public.site_settings
  for update to authenticated
  using (((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin')
  with check (((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin');

drop policy if exists "Public can read active services" on public.services;
create policy "Public can read active services" on public.services
  for select to anon, authenticated using (is_active or ((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin');

drop policy if exists "Olcaylar admins can manage services" on public.services;
create policy "Olcaylar admins can manage services" on public.services
  for update to authenticated
  using (((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin')
  with check (((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin');

drop policy if exists "Public can read active site media" on public.site_media;
create policy "Public can read active site media" on public.site_media
  for select to anon, authenticated using (is_active or ((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin');

drop policy if exists "Olcaylar admins can manage site media" on public.site_media;
create policy "Olcaylar admins can manage site media" on public.site_media
  for update to authenticated
  using (((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin')
  with check (((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin');

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('site-media', 'site-media', true, 8388608, array['image/jpeg','image/png','image/webp'])
on conflict (id) do update set public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Public can view site media" on storage.objects;
create policy "Public can view site media" on storage.objects
  for select to anon, authenticated using (bucket_id = 'site-media');

drop policy if exists "Olcaylar admins can upload site media" on storage.objects;
create policy "Olcaylar admins can upload site media" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'site-media' and ((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin');

drop policy if exists "Olcaylar admins can update site media" on storage.objects;
create policy "Olcaylar admins can update site media" on storage.objects
  for update to authenticated
  using (bucket_id = 'site-media' and ((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin')
  with check (bucket_id = 'site-media' and ((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin');

drop policy if exists "Olcaylar admins can delete site media" on storage.objects;
create policy "Olcaylar admins can delete site media" on storage.objects
  for delete to authenticated
  using (bucket_id = 'site-media' and ((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin');

create or replace function public.touch_updated_at()
returns trigger language plpgsql set search_path = '' as $$
begin
  new.updated_at = pg_catalog.now();
  return new;
end;
$$;

drop trigger if exists site_settings_touch_updated_at on public.site_settings;
create trigger site_settings_touch_updated_at before update on public.site_settings
  for each row execute function public.touch_updated_at();

drop trigger if exists services_touch_updated_at on public.services;
create trigger services_touch_updated_at before update on public.services
  for each row execute function public.touch_updated_at();

drop trigger if exists site_media_touch_updated_at on public.site_media;
create trigger site_media_touch_updated_at before update on public.site_media
  for each row execute function public.touch_updated_at();
