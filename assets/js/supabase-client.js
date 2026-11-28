(() => {
  const config = window.OLCAYLAR_SUPABASE || {};
  let clientPromise;

  const configured = () => Boolean(config.url && config.publishableKey);

  async function getClient() {
    if (!configured()) return null;
    if (!clientPromise) {
      clientPromise = import("https://esm.sh/@supabase/supabase-js@2.119.2")
        .then(({ createClient }) => createClient(config.url, config.publishableKey, {
          auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true }
        }));
    }
    return clientPromise;
  }

  async function loadPublic(client) {
    const [settingsResult, servicesResult, mediaResult] = await Promise.all([
      client.from("site_settings").select("*").eq("id", 1).maybeSingle(),
      client.from("services").select("id,title,description,price_amount,image_path,sort_order,is_active").eq("is_active", true).order("sort_order"),
      client.from("site_media").select("id,title,alt_text,image_path,sort_order,is_active").eq("is_active", true).order("sort_order")
    ]);
    for (const result of [settingsResult, servicesResult, mediaResult]) {
      if (result.error) throw result.error;
    }
    return { settings: settingsResult.data, services: servicesResult.data || [], media: mediaResult.data || [] };
  }

  function publicMediaUrl(client, path) {
    if (!path) return "";
    return client.storage.from("site-media").getPublicUrl(path).data.publicUrl;
  }

  window.OlcaylarBackend = { configured, getClient, loadPublic, publicMediaUrl };
})();
