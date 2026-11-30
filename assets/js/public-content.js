(() => {
  const backend = window.OlcaylarBackend;

  const displayPrice = (amount) => new Intl.NumberFormat("tr-TR", {
    style: "currency", currency: "TRY", maximumFractionDigits: 0
  }).format(Number(amount));

  function updatePhone(phone) {
    const digits = phone.replace(/\D/g, "");
    if (!digits) return;
    document.querySelectorAll('a[href^="tel:"]').forEach((link) => {
      link.href = `tel:${digits.startsWith("0") ? "+90" + digits.slice(1) : "+" + digits}`;
      const textNode = [...link.childNodes].find((node) => node.nodeType === Node.TEXT_NODE && (node.nodeValue.match(/\d/g) || []).length >= 7);
      if (textNode) textNode.nodeValue = phone;
    });
    const waDigits = digits.startsWith("0") ? `90${digits.slice(1)}` : digits;
    document.querySelectorAll('a[href*="wa.me/"]').forEach((link) => {
      try {
        const url = new URL(link.href);
        url.pathname = `/${waDigits}`;
        link.href = url.toString();
      } catch (_) { /* Leave the supplied static link in place if it cannot be parsed. */ }
    });
  }

  function updateAddress(address) {
    document.querySelectorAll('[data-site-setting="address"], .footer-grid > div:first-child > p:first-of-type, .map-link > span > span').forEach((node) => { node.textContent = address; });
    document.querySelectorAll('a[href*="maps/search"]').forEach((link) => {
      try {
        const url = new URL(link.href);
        url.searchParams.set("query", address);
        link.href = url.toString();
      } catch (_) { /* Retain the original map link on malformed URLs. */ }
    });
  }

  function updateHours(hours) {
    const [days, times] = hours.split(/,\s*/, 2);
    document.querySelectorAll(".footer-meta").forEach((node) => {
      const values = node.querySelectorAll(":scope > span");
      if (values[0]) values[0].textContent = days || hours;
      if (values[1] && times) values[1].textContent = times;
    });
    const heroValues = document.querySelectorAll(".hero-meta dd");
    if (heroValues[1] && days) heroValues[1].textContent = days;
    if (heroValues[2] && times) heroValues[2].textContent = times;
    document.querySelectorAll('[data-site-setting="days"]').forEach((node) => { node.textContent = days || hours; });
    document.querySelectorAll('[data-site-setting="time"]').forEach((node) => { node.textContent = times || ""; });
  }

  function updateSettings(settings) {
    if (!settings) return;
    const homeTitle = document.querySelector('[data-page="home"] h1');
    const titleText = settings.hero_title || settings.heroTitle;
    if (homeTitle && titleText) {
      const parts = titleText.split(/\s+ve\s+/i);
      if (parts.length > 1) {
        const accent = document.createElement("span");
        accent.textContent = parts.slice(1).join(" ve ");
        homeTitle.replaceChildren(document.createTextNode(`${parts[0]} ve `), accent);
      } else homeTitle.textContent = titleText;
    }
    const content = [
      ["[data-page=\"home\"] [data-content-key=\"home.intro\"]", settings.home_intro || settings.heroSummary],
      ["[data-page=\"about\"] .intro-copy", settings.about_intro || settings.aboutIntro],
      ["[data-page=\"contact\"] .intro-copy", settings.contact_intro || settings.contactIntro]
    ];
    content.forEach(([selector, value]) => {
      const node = document.querySelector(selector);
      if (node && value) node.textContent = value;
    });
    if (settings.phone) updatePhone(settings.phone);
    if (settings.address) updateAddress(settings.address);
    if (settings.hours) updateHours(settings.hours);
  }

  function ensurePriceNode(container) {
    let node = container.querySelector("[data-service-price]");
    if (!node) {
      node = document.createElement("span");
      node.className = "service-public-price";
      node.dataset.servicePrice = "";
      const title = container.querySelector("h3, h2, [role='heading']");
      if (container.classList.contains("service-detail")) container.querySelector(".service-detail-head")?.after(node);
      else if (title) title.after(node);
      else container.append(node);
    }
    return node;
  }

  function updateServices(services) {
    const byId = new Map(services.map((service) => [service.id, service]));
    document.querySelectorAll("[data-service-id]").forEach((item) => {
      const service = byId.get(item.dataset.serviceId);
      if (!service || service.is_active === false) { item.hidden = true; return; }
      item.hidden = false;
      const title = item.querySelector("h2, h3, [role='heading']");
      if (title) title.textContent = service.title;
      const description = item.querySelector("[data-service-description]") || (item.classList.contains("service-detail") ? item.querySelector("p") : null);
      if (description && service.description) description.textContent = service.description;
      const price = ensurePriceNode(item);
      price.hidden = service.price_amount === null || service.price_amount === undefined;
      price.textContent = price.hidden ? "" : displayPrice(service.price_amount);
      item.querySelectorAll('a[href*="wa.me/"]').forEach((link) => {
        try {
          const url = new URL(link.href);
          url.searchParams.set("text", `${service.title} hakkında bilgi almak istiyorum.`);
          link.href = url.toString();
        } catch (_) { /* Preserve the original inquiry link if parsing fails. */ }
      });
    });
  }

  function updateMedia(client, media) {
    const byId = new Map(media.map((item) => [item.id, item]));
    const targets = [
      ...document.querySelectorAll("[data-media-id]"),
      ...document.querySelectorAll(".gallery-grid [data-gallery-open]")
    ];
    let galleryIndex = 0;
    targets.forEach((container) => {
      const item = byId.get(container.dataset.mediaId) || (container.matches("[data-gallery-open]") ? media[galleryIndex++] : null);
      if (!item) { container.hidden = true; return; }
      container.hidden = false;
      const src = backend.publicMediaUrl(client, item.image_path);
      if (!src) return;
      const image = container.matches("img") ? container : container.querySelector("img");
      if (image) { image.src = src; image.alt = item.alt_text || item.title; }
      if (!container.matches("img")) {
        container.dataset.mediaId = item.id;
        container.dataset.fullImage = src;
        container.dataset.imageAlt = item.alt_text || item.title;
        container.dataset.caption = item.title;
        const caption = container.querySelector(".gallery-caption");
        if (caption) caption.textContent = item.title;
      }
    });
  }

  function updateDemoMedia(images) {
    const heroImage = document.querySelector('[data-media-id="workshop-1"]');
    if (heroImage && images["workshop-1"]) heroImage.src = images["workshop-1"];
    document.querySelectorAll(".gallery-grid [data-gallery-open]").forEach((button, index) => {
      const image = images[`workshop-${index + 1}`];
      if (!image) return;
      button.dataset.fullImage = image;
      const thumb = button.querySelector("img");
      if (thumb) thumb.src = image;
    });
  }

  if (!backend?.configured()) {
    try {
      const draft = JSON.parse(localStorage.getItem("olcaylar-admin-concept-v1") || "null");
      if (draft) {
        updateSettings(draft.content || {});
        updateServices((draft.services || []).map((service) => ({
          id: service.id, title: service.name, description: service.description,
          price_amount: service.price === "" ? null : Number(service.price), is_active: service.visible
        })));
        updateDemoMedia(draft.images || {});
      }
    } catch (_) { /* Static site defaults remain visible for a fresh or non-persistent browser. */ }
    return;
  }

  backend.getClient()
    .then(async (client) => {
      if (!client) return;
      const data = await backend.loadPublic(client);
      updateSettings(data.settings);
      updateServices(data.services);
      updateMedia(client, data.media);
    })
    .catch(() => {
      // The static site content remains visible if the content service is temporarily unavailable.
    });
})();
