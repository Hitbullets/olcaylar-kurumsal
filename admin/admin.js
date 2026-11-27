(() => {
  const storageKey = "olcaylar-admin-concept-v1";
  const baseServices = [
    { id: "oto-boya", name: "Oto boya", price: "", visible: true },
    { id: "kaporta", name: "Kaporta onarımı", price: "", visible: true },
    { id: "plastik-aksam", name: "Plastik tampon ve araç aksamı onarımı", price: "", visible: true },
    { id: "pasta-cila", name: "Pasta ve cila uygulaması", price: "", visible: true },
    { id: "sigorta-kasko", name: "Sigorta ve kasko işlemleri ile hasar onarımı", price: "", visible: true },
    { id: "boyasiz-gocuk", name: "Boyasız göçük düzeltme", price: "", visible: true }
  ];
  const baseContent = {
    heroTitle: "Kaporta ve oto boya.",
    heroSummary: "Araç onarım hizmetleri için Olcaylar'a telefonla ulaşın veya WhatsApp'tan yazın.",
    phone: "0507 193 19 30",
    address: "Emek Mahallesi, Küçük Sanayi, Uzalp Sokak No: 8, Eskişehir",
    hours: "Pazartesi – Cumartesi, 08.00 – 18.00"
  };
  const baseMedia = [
    { id: "workshop-1", title: "Araç hazırlığı", src: "../assets/images/atolyede-arac-hazirligi.jpeg" },
    { id: "workshop-2", title: "Yüzey hazırlığı", src: "../assets/images/arac-yuzey-hazirligi.jpeg" },
    { id: "workshop-3", title: "Atölyeden görünüm", src: "../assets/images/atolyeden-arac-gorunumu.jpeg" },
    { id: "workshop-4", title: "Atölye dış görünüm", src: "../assets/images/atolye-dis-gorunum-detayi.jpeg" },
    { id: "workshop-5", title: "Ön aksam çalışması", src: "../assets/images/on-aksam-calismasi.jpeg" },
    { id: "workshop-6", title: "Kaporta detayı", src: "../assets/images/arac-kaporta-detayi.jpeg" }
  ];
  let state = { services: baseServices.map((item) => ({ ...item })), content: { ...baseContent }, images: {} };
  try {
    const stored = JSON.parse(localStorage.getItem(storageKey) || "null");
    if (stored) {
      state.services = baseServices.map((item) => ({ ...item, ...(stored.services || []).find((saved) => saved.id === item.id) }));
      state.content = { ...baseContent, ...(stored.content || {}) };
      state.images = stored.images || {};
    }
  } catch (_) { /* Keep the safe defaults if this browser has no usable local storage. */ }

  const saveState = () => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(state));
      return true;
    } catch (_) {
      showToast("Tarayıcı saklama alanı dolu. Daha küçük bir görsel seçin.");
      return false;
    }
  };
  const toast = document.querySelector("#admin-toast");
  let toastTimer;
  const showToast = (message) => {
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add("is-visible");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toast.classList.remove("is-visible"), 3400);
  };
  const money = (value) => {
    if (value === "" || value === null || value === undefined || !Number.isFinite(Number(value))) return "Fiyat eklenmedi";
    return new Intl.NumberFormat("tr-TR", { style: "currency", currency: "TRY", maximumFractionDigits: 0 }).format(Number(value));
  };

  const serviceRows = document.querySelector("#service-rows");
  const miniList = document.querySelector("#mini-service-list");
  const countNode = document.querySelector("#service-count");
  const priceNode = document.querySelector("#price-count");
  const serviceDialog = document.querySelector("#service-dialog");
  const serviceForm = document.querySelector("#service-form");
  const closeDialog = () => serviceDialog?.close();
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
        const slug = document.createElement("small"); slug.textContent = "/hizmetler#" + service.id;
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
      state.services.slice(0, 4).forEach((service, index) => {
        const row = document.createElement("div"); row.className = "mini-service";
        const num = document.createElement("span"); num.className = "mini-no"; num.textContent = String(index + 1).padStart(2, "0");
        const title = document.createElement("span"); title.className = "mini-service-name"; title.textContent = service.name;
        const price = document.createElement("span"); price.className = "mini-price"; price.textContent = money(service.price);
        row.append(num, title, price); miniList.append(row);
      });
    }
    if (countNode) countNode.textContent = String(state.services.filter((service) => service.visible).length);
    if (priceNode) priceNode.textContent = state.services.filter((service) => service.price !== "" && service.price !== null && service.price !== undefined).length + " / " + state.services.length;
  };
  renderServices();

  const editService = (id) => {
    const service = state.services.find((item) => item.id === id);
    if (!service || !serviceForm || !serviceDialog) return;
    serviceForm.elements.id.value = service.id;
    serviceForm.elements.name.value = service.name;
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
  serviceForm?.addEventListener("submit", (event) => {
    event.preventDefault();
    const formData = new FormData(serviceForm);
    const item = state.services.find((service) => service.id === formData.get("id"));
    if (!item) return;
    item.name = String(formData.get("name") || "").trim();
    item.price = String(formData.get("price") || "").trim();
    item.visible = serviceForm.elements.visible.checked;
    if (saveState()) {
      renderServices(); closeDialog(); showToast("Hizmet taslağı kaydedildi. Site önizlemesini yenileyin.");
    }
  });
  document.querySelector("#close-dialog")?.addEventListener("click", closeDialog);
  document.querySelector("#cancel-dialog")?.addEventListener("click", closeDialog);

  const search = document.querySelector("#service-search");
  search?.addEventListener("input", () => {
    const query = search.value.trim().toLocaleLowerCase("tr-TR");
    serviceRows?.querySelectorAll("tr").forEach((row) => { row.hidden = !row.textContent.toLocaleLowerCase("tr-TR").includes(query); });
  });

  const contentForm = document.querySelector("#content-form");
  if (contentForm) {
    Object.entries(state.content).forEach(([key, value]) => { if (contentForm.elements[key]) contentForm.elements[key].value = value; });
    contentForm.addEventListener("submit", (event) => {
      event.preventDefault();
      const formData = new FormData(contentForm);
      state.content = { ...state.content, ...Object.fromEntries(formData.entries()) };
      if (saveState()) showToast("Site içerik taslağı kaydedildi. Site önizlemesini yenileyin.");
    });
  }

  const mediaGrid = document.querySelector("#media-grid");
  if (mediaGrid) {
    baseMedia.forEach((media, index) => {
      const card = document.createElement("article"); card.className = "media-item";
      const thumb = document.createElement("div"); thumb.className = "media-thumb";
      const img = document.createElement("img"); img.src = state.images[media.id] || media.src; img.alt = media.title; thumb.append(img);
      const tag = document.createElement("span"); tag.className = "media-number"; tag.textContent = String(index + 1).padStart(2, "0") + " / FOTOĞRAF"; thumb.append(tag);
      const info = document.createElement("div"); info.className = "media-info";
      const name = document.createElement("strong"); name.textContent = media.title;
      const input = document.createElement("input"); input.type = "file"; input.accept = "image/jpeg,image/png,image/webp"; input.className = "hidden-file"; input.setAttribute("aria-label", media.title + " için yeni görsel seç");
      const button = document.createElement("button"); button.type = "button"; button.textContent = "Görseli değiştir"; button.addEventListener("click", () => input.click());
      input.addEventListener("change", async () => {
        const file = input.files && input.files[0];
        if (!file) return;
        try {
          const dataUrl = await compressImage(file);
          state.images[media.id] = dataUrl;
          if (saveState()) { img.src = dataUrl; showToast("Görsel taslağı bu tarayıcıya kaydedildi. Site önizlemesini yenileyin."); }
        } catch (_) { showToast("Bu görsel işlenemedi. JPG, PNG veya WebP dosyası seçin."); }
      });
      info.append(name, button, input); card.append(thumb, info); mediaGrid.append(card);
    });
  }
  function compressImage(file) {
    return new Promise((resolve, reject) => {
      if (!file.type.startsWith("image/")) { reject(new Error("Unsupported file")); return; }
      const objectUrl = URL.createObjectURL(file); const image = new Image();
      image.onload = () => {
        URL.revokeObjectURL(objectUrl);
        const scale = Math.min(1, 1400 / Math.max(image.naturalWidth, image.naturalHeight));
        const canvas = document.createElement("canvas"); canvas.width = Math.round(image.naturalWidth * scale); canvas.height = Math.round(image.naturalHeight * scale);
        const context = canvas.getContext("2d"); if (!context) { reject(new Error("No canvas")); return; }
        context.drawImage(image, 0, 0, canvas.width, canvas.height);
        canvas.toBlob((blob) => {
          if (!blob) { reject(new Error("Could not encode image")); return; }
          if (blob.size > 950000) { reject(new Error("Image too large after compression")); return; }
          const reader = new FileReader(); reader.onload = () => resolve(String(reader.result)); reader.onerror = reject; reader.readAsDataURL(blob);
        }, "image/jpeg", 0.78);
      };
      image.onerror = () => { URL.revokeObjectURL(objectUrl); reject(new Error("Could not load image")); };
      image.src = objectUrl;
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
  document.querySelector("#reset-demo")?.addEventListener("click", () => {
    try { localStorage.removeItem(storageKey); } catch (_) { /* No persistent draft to clear. */ }
    state = { services: baseServices.map((item) => ({ ...item })), content: { ...baseContent }, images: {} };
    contentForm?.reset();
    if (contentForm) Object.entries(baseContent).forEach(([key, value]) => { contentForm.elements[key].value = value; });
    renderServices();
    if (mediaGrid) { mediaGrid.replaceChildren(); location.reload(); return; }
    showToast("Demo değişiklikleri sıfırlandı.");
  });

  const loginForm = document.querySelector("#login-form");
  loginForm?.addEventListener("submit", (event) => {
    event.preventDefault();
    const message = document.querySelector("#auth-message");
    if (message) message.textContent = "Bu konseptte kullanıcı doğrulaması bağlı değil. Panel görünümü için demo bağlantısını kullanın.";
  });
})();
