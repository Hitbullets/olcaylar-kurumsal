(async () => {
  const storageKey = "olcaylar-admin-concept-v1";
  const backend = window.OlcaylarBackend;
  const liveMode = Boolean(backend?.configured());
  const isPanel = document.body.classList.contains("admin-page");
  const demoCallout = document.querySelector(".demo-callout");
  if (demoCallout) demoCallout.hidden = liveMode;
  if (liveMode && isPanel) document.documentElement.style.visibility = "hidden";

  const baseServices = [
    { id: "oto-boya", name: "Oto Boya", description: "Oto boya ihtiyacınızı paylaşın. Kapsam ve fiyat bilgisi için Olcaylar ile görüşün.", price: "", visible: true },
    { id: "kaporta-onarimi", name: "Kaporta Onarımı", description: "Kaporta onarımı ihtiyacınızı anlatın; kapsam ve fiyat bilgisini Olcaylar ile görüşün.", price: "", visible: true },
    { id: "plastik-tampon", name: "Plastik Tampon ve Araç Aksamı Onarımı", description: "Tampon veya araç aksamındaki onarım ihtiyacı için Olcaylar’dan bilgi alın.", price: "", visible: true },
    { id: "pasta-cila", name: "Pasta ve Cila Uygulaması", description: "Pasta ve cila uygulaması hakkında bilgi ve fiyat için Olcaylar ile görüşün.", price: "", visible: true },
    { id: "sigorta-kasko", name: "Sigorta ve Kasko İşlemleri ile Hasar Onarımı", description: "Sigorta ve kasko işlemleriyle ilgili hasar onarımı hakkında bilgi için Olcaylar’a ulaşın.", price: "", visible: true },
    { id: "boyasiz-gocuk", name: "Boyasız Göçük Düzeltme", description: "Boyasız göçük düzeltme ihtiyacınızı paylaşın; kapsam ve fiyat için Olcaylar ile görüşün.", price: "", visible: true }
  ];
  const baseContent = {
    heroTitle: "Kaporta ve oto boya.",
    heroSummary: "Aracınızdaki kaporta veya boya ihtiyacını paylaşın. Hizmet kapsamı ve fiyat bilgisi için Olcaylar ile görüşün; fiyat araç incelendikten sonra netleşir.",
    aboutIntro: "Olcaylar Kaporta ve Boya Servisi, Eskişehir Emek Mahallesi Küçük Sanayi’de hizmet verir. Hizmet kapsamı ve fiyat bilgisi için doğrudan iletişim kurabilirsiniz.",
    contactIntro: "Hizmet kapsamı ve fiyat bilgisi için Olcaylar’ı arayın veya WhatsApp’tan yazın. Fiyat, araç fiziki olarak incelendikten sonra netleşir.",
    phone: "0507 193 19 30",
    address: "Emek Mahallesi, Küçük Sanayi, Uzalp Sokak No: 8, Eskişehir",
    hours: "Pazartesi – Cumartesi, 08.00 – 18.00"
  };
  const baseMedia = [
    { id: "workshop-1", title: "Atölyede araç hazırlığı", src: "../assets/images/atolyede-arac-hazirligi.jpeg" },
    { id: "workshop-2", title: "Atölyeden araç görünümü", src: "../assets/images/atolyeden-arac-gorunumu.jpeg" },
    { id: "workshop-3", title: "Kaporta detayı", src: "../assets/images/arac-kaporta-detayi.jpeg" },
    { id: "workshop-4", title: "Yüzey hazırlığı", src: "../assets/images/arac-yuzey-hazirligi.jpeg" },
    { id: "workshop-5", title: "Ön aksam çalışması", src: "../assets/images/on-aksam-calismasi.jpeg" },
    { id: "workshop-6", title: "Atölye dış görünümü", src: "../assets/images/atolye-dis-gorunum-detayi.jpeg" }
  ];
  const toast = document.querySelector("#admin-toast");
  let toastTimer;
  const showToast = (message) => {
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add("is-visible");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toast.classList.remove("is-visible"), 3400);
  };
  const validationMessageFor = (field) => {
    if (field.validity.valueMissing) return "Bu alanı doldurun.";
    if (field.validity.typeMismatch) return "Geçerli bir e-posta adresi girin.";
    if (field.validity.tooShort) return `En az ${field.minLength} karakter girin.`;
    if (field.validity.rangeUnderflow) return `En az ${field.min} değerini girin.`;
    if (field.validity.stepMismatch) return "Geçerli bir değer girin.";
    return "Girdiğinizi kontrol edin.";
  };
  const clearFieldError = (field) => {
    const id = field.dataset.errorId;
    if (id) document.getElementById(id)?.remove();
    field.removeAttribute("aria-invalid");
    if (id) {
      const describedBy = (field.getAttribute("aria-describedby") || "").split(/\s+/).filter((item) => item && item !== id);
      if (describedBy.length) field.setAttribute("aria-describedby", describedBy.join(" "));
      else field.removeAttribute("aria-describedby");
      delete field.dataset.errorId;
    }
  };
  const showFieldError = (field, message) => {
    clearFieldError(field);
    const error = document.createElement("span");
    const id = `field-error-${Math.random().toString(36).slice(2, 10)}`;
    error.id = id;
    error.className = "validation-error";
    error.setAttribute("role", "alert");
    error.textContent = message;
    field.insertAdjacentElement("afterend", error);
    field.dataset.errorId = id;
    field.setAttribute("aria-invalid", "true");
    const describedBy = (field.getAttribute("aria-describedby") || "").split(/\s+/).filter(Boolean);
    field.setAttribute("aria-describedby", [...describedBy, id].join(" "));
  };
  const validateForm = (form) => {
    let firstInvalid = null;
    Array.from(form.elements).forEach((field) => {
      if (!field.willValidate) return;
      clearFieldError(field);
      if (field.validity.valid) return;
      showFieldError(field, validationMessageFor(field));
      firstInvalid ||= field;
    });
    firstInvalid?.focus();
    return !firstInvalid;
  };
  const installFormValidation = (form) => {
    form?.querySelectorAll("input, textarea, select").forEach((field) => {
      field.addEventListener("input", () => {
        if (field.dataset.errorId && field.validity.valid) clearFieldError(field);
      });
      field.addEventListener("change", () => {
        if (field.dataset.errorId && field.validity.valid) clearFieldError(field);
      });
    });
  };
  const installTextareaGrowth = (root = document) => {
    root.querySelectorAll("textarea[data-autogrow]").forEach((field) => {
      const resize = () => { field.style.height = "auto"; field.style.height = `${field.scrollHeight}px`; };
      field.addEventListener("input", resize);
      resize();
    });
  };
  document.querySelectorAll("form[novalidate]").forEach(installFormValidation);
  installTextareaGrowth();
  const money = (value) => {
    if (value === "" || value === null || value === undefined || !Number.isFinite(Number(value))) return "Fiyat eklenmedi";
    return new Intl.NumberFormat("tr-TR", { style: "currency", currency: "TRY", maximumFractionDigits: 0 }).format(Number(value));
  };
  let client = null;
  if (liveMode) {
    try { client = await backend.getClient(); }
    catch (_) { /* Fail closed below; live mode never falls back to local demo saves. */ }
  }
  if (isPanel && liveMode) {
    if (!client) { location.replace("index.html?connection=unavailable"); return; }
    let user = null;
    try {
      const { data, error } = await client.auth.getUser();
      if (error) throw error;
      user = data.user;
    } catch (_) { location.replace("index.html?connection=unavailable"); return; }
    if (!user || user.app_metadata?.role !== "admin") {
      await client.auth.signOut().catch(() => {});
      location.replace("index.html?access=denied");
      return;
    }
    const notice = document.querySelector(".preview-notice");
    if (notice) notice.hidden = true;
    const modePill = document.querySelector(".topbar-right .preview-pill");
    if (modePill) modePill.textContent = "Canlı yönetim";
    const account = document.querySelector(".account-chip strong");
    if (account) account.textContent = user.email || "Yetkili kullanıcı";
    const reset = document.querySelector("#reset-demo");
    if (reset) reset.hidden = true;
    const mediaNote = document.querySelector(".media-footnote");
    if (mediaNote) mediaNote.textContent = "Yüklenen görsel kaydedildiğinde atölye galerisinde tüm ziyaretçilere görünür.";
    document.documentElement.style.visibility = "visible";
  }
  if (liveMode && !client && !isPanel) {
    const message = document.querySelector("#auth-message");
    if (message) message.textContent = "Giriş hizmetine şu anda ulaşılamıyor. Lütfen biraz sonra tekrar deneyin.";
  }

  let state = { services: baseServices.map((item) => ({ ...item })), content: { ...baseContent }, images: {}, imagePaths: {} };
  if (!liveMode) {
    try {
      const stored = JSON.parse(localStorage.getItem(storageKey) || "null");
      if (stored) {
        state.services = baseServices.map((item) => ({ ...item, ...(stored.services || []).find((saved) => saved.id === item.id) }));
        state.content = { ...baseContent, ...(stored.content || {}) };
        state.images = stored.images || {};
        state.imagePaths = {};
      }
    } catch (_) { /* Keep safe defaults if local storage is unavailable. */ }
  }

  const serviceRows = document.querySelector("#service-rows");
  const miniList = document.querySelector("#mini-service-list");
  const countNode = document.querySelector("#service-count");
  const priceNode = document.querySelector("#price-count");
  const serviceDialog = document.querySelector("#service-dialog");
  const serviceForm = document.querySelector("#service-form");
  const contentForm = document.querySelector("#content-form");
  const mediaGrid = document.querySelector("#media-grid");
  let liveContentLoaded = !liveMode;
  const closeDialog = () => serviceDialog?.close();

  async function loadLiveState() {
    if (!liveMode || !client) return;
    const [settingsResult, servicesResult, mediaResult] = await Promise.all([
      client.from("site_settings").select("*").eq("id", 1).maybeSingle(),
      client.from("services").select("*").order("sort_order"),
      client.from("site_media").select("*").order("sort_order")
    ]);
    for (const result of [settingsResult, servicesResult, mediaResult]) if (result.error) throw result.error;
    if (!settingsResult.data) throw new Error("Site ayar kaydı bulunamadı. Kurulum SQL dosyasını kontrol edin.");
    const settings = settingsResult.data;
    state.content = {
      heroTitle: settings.hero_title,
      heroSummary: settings.home_intro,
      aboutIntro: settings.about_intro,
      contactIntro: settings.contact_intro,
      phone: settings.phone,
      address: settings.address,
      hours: settings.hours
    };
    state.services = (servicesResult.data || []).map((item) => ({
      id: item.id, name: item.title, description: item.description,
      price: item.price_amount ?? "", visible: item.is_active
    }));
    state.images = {};
    state.imagePaths = {};
    (mediaResult.data || []).forEach((item) => {
      if (item.image_path) {
        state.imagePaths[item.id] = item.image_path;
        state.images[item.id] = backend.publicMediaUrl(client, item.image_path);
      }
    });
  }

  if (isPanel && liveMode && client) {
    try { await loadLiveState(); liveContentLoaded = true; }
    catch (error) {
      document.documentElement.style.visibility = "visible";
      showToast("Canlı içerik yüklenemedi. Veritabanı şemasını ve bağlantıyı kontrol edin.");
      console.error("Olcaylar admin content load failed", error);
    }
    document.querySelectorAll(".form-footer > span").forEach((node) => { node.textContent = "Kaydedilen içerikler tüm ziyaretçilere anında yansır."; });
  }

  const saveDemo = () => {
    try { localStorage.setItem(storageKey, JSON.stringify(state)); return true; }
    catch (_) { showToast("Tarayıcı saklama alanı dolu. Daha küçük bir görsel seçin."); return false; }
  };
  const renderServices = () => {
    if (serviceRows) {
      serviceRows.replaceChildren();
      state.services.forEach((service, index) => {
        const row = document.createElement("tr");
        const nameCell = document.createElement("td");
        const nameWrap = document.createElement("div"); nameWrap.className = "table-service";
        const number = document.createElement("span"); number.className = "table-service-no"; number.textContent = String(index + 1).padStart(2, "0");
        const textWrap = document.createElement("span");
        const name = document.createElement("strong"); name.textContent = service.name;
        const slug = document.createElement("small"); slug.textContent = `/hizmetler#${service.id}`;
        textWrap.append(name, slug); nameWrap.append(number, textWrap); nameCell.append(nameWrap);
        const priceCell = document.createElement("td"); priceCell.textContent = money(service.price); if (!service.price) priceCell.className = "price-empty";
        const statusCell = document.createElement("td"); const status = document.createElement("span"); status.className = "status-pill" + (service.visible ? "" : " is-hidden");
        const dot = document.createElement("i"); dot.setAttribute("aria-hidden", "true"); status.append(dot, document.createTextNode(service.visible ? "Görünür" : "Gizli")); statusCell.append(status);
        const actionCell = document.createElement("td"); const edit = document.createElement("button"); edit.type = "button"; edit.className = "row-edit"; edit.textContent = "Düzenle"; edit.dataset.editService = service.id; actionCell.append(edit);
        row.append(nameCell, priceCell, statusCell, actionCell); serviceRows.append(row);
      });
    }
    if (miniList) {
      miniList.replaceChildren();
      state.services.filter((service) => service.visible).slice(0, 4).forEach((service, index) => {
        const row = document.createElement("div"); row.className = "mini-service";
        const num = document.createElement("span"); num.className = "mini-no"; num.textContent = String(index + 1).padStart(2, "0");
        const title = document.createElement("span"); title.className = "mini-service-name"; title.textContent = service.name;
        const price = document.createElement("span"); price.className = "mini-price"; price.textContent = money(service.price);
        row.append(num, title, price); miniList.append(row);
      });
    }
    if (countNode) countNode.textContent = String(state.services.filter((service) => service.visible).length);
    if (priceNode) priceNode.textContent = `${state.services.filter((service) => service.price !== "" && service.price !== null && service.price !== undefined).length} / ${state.services.length}`;
  };

  const editService = (id) => {
    const service = state.services.find((item) => item.id === id);
    if (!service || !serviceForm || !serviceDialog) return;
    serviceForm.elements.id.value = service.id;
    serviceForm.elements.name.value = service.name;
    serviceForm.elements.description.value = service.description || "";
    serviceForm.elements.price.value = service.price || "";
    serviceForm.elements.visible.checked = Boolean(service.visible);
    document.querySelector("#dialog-title").textContent = service.name;
    serviceDialog.showModal();
    serviceForm.elements.name.focus();
  };
  serviceRows?.addEventListener("click", (event) => {
    const editButton = event.target.closest("[data-edit-service]");
    if (editButton) editService(editButton.dataset.editService);
  });
  serviceForm?.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (!validateForm(serviceForm)) return;
    const formData = new FormData(serviceForm);
    const item = state.services.find((service) => service.id === formData.get("id"));
    if (!item) return;
    const values = {
      name: String(formData.get("name") || "").trim(),
      description: String(formData.get("description") || "").trim(),
      price: String(formData.get("price") || "").trim(),
      visible: serviceForm.elements.visible.checked
    };
    if (liveMode) {
      if (!client) { showToast("Canlı yönetim bağlantısı hazır değil. Hiçbir değişiklik kaydedilmedi."); return; }
      if (!liveContentLoaded) { showToast("Canlı içerik henüz yüklenmedi. Hiçbir değişiklik kaydedilmedi."); return; }
      const { error } = await client.from("services").update({
        title: values.name, description: values.description,
        price_amount: values.price === "" ? null : Number(values.price), is_active: values.visible
      }).eq("id", item.id);
      if (error) { showToast("Hizmet kaydedilemedi. Yönetici yetkisini kontrol edin."); return; }
      Object.assign(item, values); renderServices(); closeDialog(); showToast("Hizmet canlı siteye kaydedildi."); return;
    }
    Object.assign(item, values);
    if (saveDemo()) { renderServices(); closeDialog(); showToast("Hizmet taslağı bu tarayıcıya kaydedildi."); }
  });
  document.querySelector("#close-dialog")?.addEventListener("click", closeDialog);
  document.querySelector("#cancel-dialog")?.addEventListener("click", closeDialog);

  const search = document.querySelector("#service-search");
  search?.addEventListener("input", () => {
    const query = search.value.trim().toLocaleLowerCase("tr-TR");
    serviceRows?.querySelectorAll("tr").forEach((row) => { row.hidden = !row.textContent.toLocaleLowerCase("tr-TR").includes(query); });
  });

  if (contentForm) {
    Object.entries(state.content).forEach(([key, value]) => { if (contentForm.elements[key]) contentForm.elements[key].value = value || ""; });
    contentForm.addEventListener("submit", async (event) => {
      event.preventDefault();
      if (!validateForm(contentForm)) return;
      const values = Object.fromEntries(new FormData(contentForm).entries());
      if (liveMode) {
        if (!client) { showToast("Canlı yönetim bağlantısı hazır değil. Hiçbir değişiklik kaydedilmedi."); return; }
        if (!liveContentLoaded) { showToast("Canlı içerik henüz yüklenmedi. Hiçbir değişiklik kaydedilmedi."); return; }
        const { error } = await client.from("site_settings").update({
          hero_title: values.heroTitle.trim(), home_intro: values.heroSummary.trim(),
          about_intro: values.aboutIntro.trim(), contact_intro: values.contactIntro.trim(),
          phone: values.phone.trim(), address: values.address.trim(), hours: values.hours.trim()
        }).eq("id", 1);
        if (error) { showToast("Site içerikleri kaydedilemedi. Yönetici yetkisini kontrol edin."); return; }
        state.content = { ...state.content, ...values };
        showToast("İçerikler tüm site sayfalarına kaydedildi."); return;
      }
      state.content = { ...state.content, ...values };
      if (saveDemo()) showToast("Site içerik taslağı bu tarayıcıya kaydedildi.");
    });
  }

  if (mediaGrid) {
    baseMedia.forEach((media, index) => {
      const card = document.createElement("article"); card.className = "media-item";
      const thumb = document.createElement("div"); thumb.className = "media-thumb";
      const img = document.createElement("img"); img.src = state.images[media.id] || media.src; img.alt = media.title; thumb.append(img);
      const tag = document.createElement("span"); tag.className = "media-number"; tag.textContent = `${String(index + 1).padStart(2, "0")} / FOTOĞRAF`; thumb.append(tag);
      const info = document.createElement("div"); info.className = "media-info";
      const name = document.createElement("strong"); name.textContent = media.title;
      const input = document.createElement("input"); input.type = "file"; input.accept = "image/jpeg,image/png,image/webp"; input.className = "hidden-file"; input.setAttribute("aria-label", `${media.title} için yeni görsel seç`);
      const button = document.createElement("button"); button.type = "button"; button.textContent = "Görseli değiştir"; button.addEventListener("click", () => input.click());
      input.addEventListener("change", async () => {
        const file = input.files && input.files[0];
        if (!file) return;
        button.disabled = true;
        input.disabled = true;
        showToast("Görsel hazırlanıyor ve yükleniyor…");
        try {
          const blob = await compressImage(file);
          if (liveMode) {
            if (!client) { showToast("Canlı yönetim bağlantısı hazır değil. Görsel yüklenmedi."); return; }
            if (!liveContentLoaded) { showToast("Canlı içerik henüz yüklenmedi. Görsel yüklenmedi."); return; }
            const storage = client.storage.from("site-media");
            const token = window.crypto?.randomUUID?.() || Math.random().toString(36).slice(2);
            const path = `${media.id}/${Date.now()}-${token}.jpg`;
            const { error: uploadError } = await storage.upload(path, blob, { contentType: "image/jpeg", cacheControl: "3600" });
            if (uploadError) { showToast("Görsel yüklenemedi. Depolama yetkisini kontrol edin."); return; }
            const { error: updateError } = await client.from("site_media").update({ image_path: path }).eq("id", media.id);
            if (updateError) {
              await storage.remove([path]).catch(() => {});
              showToast("Görsel kaydı güncellenemedi."); return;
            }
            const previousPath = state.imagePaths[media.id];
            state.imagePaths[media.id] = path;
            const url = backend.publicMediaUrl(client, path);
            state.images[media.id] = url; img.src = url;
            showToast("Görsel canlı site galerisine kaydedildi.");
            if (previousPath && previousPath !== path) {
              const { error: cleanupError } = await storage.remove([previousPath]);
              if (cleanupError) console.warn("Olcaylar replaced image cleanup failed", cleanupError);
            }
            return;
          }
          state.images[media.id] = await blobToDataUrl(blob);
          if (saveDemo()) { img.src = state.images[media.id]; showToast("Görsel taslağı bu tarayıcıya kaydedildi."); }
        } catch (_) { showToast("Görsel işlenemedi. JPG, PNG veya WebP dosyası seçin."); }
        finally { button.disabled = false; input.disabled = false; input.value = ""; }
      });
      info.append(name, button, input); card.append(thumb, info); mediaGrid.append(card);
    });
  }

  function compressImage(file) {
    return new Promise((resolve, reject) => {
      if (!/^image\/(jpeg|png|webp)$/i.test(file.type)) { reject(new Error("Unsupported image type")); return; }
      const objectUrl = URL.createObjectURL(file); const image = new Image();
      image.onload = () => {
        URL.revokeObjectURL(objectUrl);
        const scale = Math.min(1, 1800 / Math.max(image.naturalWidth, image.naturalHeight));
        const canvas = document.createElement("canvas"); canvas.width = Math.round(image.naturalWidth * scale); canvas.height = Math.round(image.naturalHeight * scale);
        const context = canvas.getContext("2d"); if (!context) { reject(new Error("No canvas")); return; }
        context.drawImage(image, 0, 0, canvas.width, canvas.height);
        canvas.toBlob((blob) => {
          if (!blob) { reject(new Error("Could not encode image")); return; }
          if (blob.size > 7500000) { reject(new Error("Image too large after compression")); return; }
          resolve(blob);
        }, "image/jpeg", 0.82);
      };
      image.onerror = () => { URL.revokeObjectURL(objectUrl); reject(new Error("Could not load image")); };
      image.src = objectUrl;
    });
  }
  function blobToDataUrl(blob) {
    return new Promise((resolve, reject) => {
      if (blob.size > 950000) { reject(new Error("Demo image is too large for browser storage")); return; }
      const reader = new FileReader(); reader.onload = () => resolve(String(reader.result)); reader.onerror = reject; reader.readAsDataURL(blob);
    });
  }

  const views = Array.from(document.querySelectorAll("[data-view-panel]"));
  const showView = (name) => {
    views.forEach((view) => { const active = view.dataset.viewPanel === name; view.hidden = !active; view.classList.toggle("is-active", active); });
    document.querySelectorAll("[data-view]").forEach((button) => { const active = button.dataset.view === name; button.classList.toggle("is-active", active); if (active) button.setAttribute("aria-current", "page"); else button.removeAttribute("aria-current"); });
    window.scrollTo({ top: 0, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
  };
  document.querySelectorAll("[data-view]").forEach((button) => button.addEventListener("click", () => showView(button.dataset.view)));
  document.querySelectorAll("[data-go-view]").forEach((button) => button.addEventListener("click", () => showView(button.dataset.goView)));
  document.querySelector(".notice-close")?.addEventListener("click", (event) => event.currentTarget.closest(".preview-notice").remove());
  document.querySelector("[data-admin-logout]")?.addEventListener("click", async (event) => {
    if (!liveMode) return;
    event.preventDefault();
    if (client) await client.auth.signOut();
    location.replace("index.html");
  });
  document.querySelector("#reset-demo")?.addEventListener("click", () => {
    if (liveMode) return;
    try { localStorage.removeItem(storageKey); } catch (_) { /* No persistent demo data to clear. */ }
    state = { services: baseServices.map((item) => ({ ...item })), content: { ...baseContent }, images: {}, imagePaths: {} };
    contentForm?.reset();
    if (contentForm) Object.entries(baseContent).forEach(([key, value]) => { if (contentForm.elements[key]) contentForm.elements[key].value = value; });
    renderServices();
    if (mediaGrid) { location.reload(); return; }
    showToast("Demo değişiklikleri sıfırlandı.");
  });
  renderServices();

  const loginForm = document.querySelector("#login-form");
  const bootstrapCard = document.querySelector("#bootstrap-setup");
  const bootstrapForm = document.querySelector("#bootstrap-form");
  let bootstrapReady = false;
  if (loginForm && liveMode && client) {
    try {
      const { data, error } = await client.from("admin_bootstrap_status").select("is_open").eq("id", 1).maybeSingle();
      bootstrapReady = !error && data?.is_open === true;
    } catch (_) { bootstrapReady = false; }
    if (bootstrapCard) bootstrapCard.hidden = !bootstrapReady;
  }
  loginForm?.addEventListener("submit", async (event) => {
    event.preventDefault();
    const message = document.querySelector("#auth-message");
    const setMessage = (text) => { if (message) message.textContent = text; };
    if (!validateForm(loginForm)) return;
    if (!liveMode) { setMessage("Canlı giriş henüz yapılandırılmadı. Bu ekran yalnızca panel önizlemesidir."); return; }
    if (!client) { setMessage("Giriş hizmetine şu anda ulaşılamıyor. Lütfen biraz sonra tekrar deneyin."); return; }
    const email = String(loginForm.elements.email.value || "").trim();
    const password = String(loginForm.elements.password.value || "");
    const submitButton = loginForm.querySelector("button[type='submit']");
    if (submitButton) submitButton.disabled = true;
    setMessage("Güvenli oturum açılıyor…");
    try {
      const { data, error } = await client.auth.signInWithPassword({ email, password });
      if (error || !data.user) { setMessage("Giriş başarısız. E-posta ve şifreyi kontrol edin."); return; }
      if (data.user.app_metadata?.role !== "admin") {
        await client.auth.signOut();
        setMessage("Bu hesap için yönetici erişimi tanımlı değil.");
        return;
      }
      location.assign("panel.html");
    } catch (_) {
      setMessage("Giriş hizmetine şu anda ulaşılamıyor. Lütfen biraz sonra tekrar deneyin.");
    } finally {
      if (submitButton) submitButton.disabled = false;
    }
  });
  bootstrapForm?.addEventListener("submit", async (event) => {
    event.preventDefault();
    const message = document.querySelector("#bootstrap-message");
    const setMessage = (text) => { if (message) message.textContent = text; };
    if (!liveMode || !client || !bootstrapReady) { setMessage("İlk yönetici kurulumu şu anda kullanılamıyor."); return; }
    if (!validateForm(bootstrapForm)) return;
    const email = String(bootstrapForm.elements.email.value || "").trim();
    const password = String(bootstrapForm.elements.password.value || "");
    const passwordConfirm = String(bootstrapForm.elements.passwordConfirm.value || "");
    if (password !== passwordConfirm) { showFieldError(bootstrapForm.elements.passwordConfirm, "Şifre alanları eşleşmiyor."); bootstrapForm.elements.passwordConfirm.focus(); return; }
    const submitButton = bootstrapForm.querySelector("button[type='submit']");
    if (submitButton) submitButton.disabled = true;
    setMessage("E-posta doğrulaması başlatılıyor…");
    let result;
    try {
      result = await client.auth.signUp({
        email,
        password,
        options: { emailRedirectTo: new URL("./index.html", window.location.href).href }
      });
    } catch (_) { result = { data: null, error: true }; }
    if (result.error || !result.data?.user) {
      if (submitButton) submitButton.disabled = false;
      setMessage("Kayıt başlatılamadı. Yetkili e-posta adresini ve Auth yönlendirme ayarını kontrol edin.");
      return;
    }
    if (result.data.user.app_metadata?.role === "admin" && result.data.session) {
      location.assign("panel.html");
      return;
    }
    setMessage("Doğrulama bağlantısı gönderildiyse yetkili e-posta kutusunu kontrol edin. Bağlantıyı açtıktan sonra yönetici hesabınızla giriş yapabilirsiniz.");
  });
  if (loginForm && liveMode) {
    if (location.search.includes("access=denied")) document.querySelector("#auth-message").textContent = "Yönetici erişimi bulunamadı. Bu panel yalnızca yetkili hesaplara açıktır.";
    if (location.search.includes("connection=unavailable")) document.querySelector("#auth-message").textContent = "Canlı yönetim bağlantısı kullanılamıyor. Lütfen daha sonra tekrar deneyin.";
    if (client) {
      const { data } = await client.auth.getUser().catch(() => ({ data: { user: null } }));
      if (data.user?.app_metadata?.role === "admin") location.replace("panel.html");
    }
    const demoCallout = document.querySelector(".demo-callout");
    if (demoCallout) demoCallout.hidden = true;
  }
})();
