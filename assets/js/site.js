(() => {
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  document.querySelectorAll("textarea[data-autogrow]").forEach((field) => {
    const resize = () => { field.style.height = "auto"; field.style.height = `${field.scrollHeight}px`; };
    field.addEventListener("input", resize);
    resize();
  });
  const serviceDetails = [...document.querySelectorAll("details.service-detail")];
  serviceDetails.forEach((item) => {
    item.addEventListener("toggle", () => {
      if (!item.open) return;
      serviceDetails.forEach((other) => { if (other !== item) other.open = false; });
    });
  });
  if (serviceDetails.length && window.location.hash) {
    const targetId = window.location.hash.slice(1);
    const target = serviceDetails.find((item) => item.id === targetId);
    if (target) {
      serviceDetails.forEach((item) => { item.open = item === target; });
    }
  }
  const menuButton = document.querySelector("[data-menu-open]");
  const drawer = document.querySelector("[data-mobile-drawer]");
  const closeButtons = document.querySelectorAll("[data-menu-close]");
  let lastFocus = null;

  const closeMenu = () => {
    if (!drawer || !menuButton) return;
    drawer.classList.remove("is-open");
    drawer.setAttribute("aria-hidden", "true");
    menuButton.setAttribute("aria-expanded", "false");
    document.body.classList.remove("menu-open");
    lastFocus?.focus();
  };

  const openMenu = () => {
    if (!drawer || !menuButton) return;
    lastFocus = document.activeElement;
    drawer.classList.add("is-open");
    drawer.setAttribute("aria-hidden", "false");
    menuButton.setAttribute("aria-expanded", "true");
    document.body.classList.add("menu-open");
    drawer.querySelector("[data-menu-close]")?.focus();
  };

  menuButton?.addEventListener("click", () => {
    menuButton.getAttribute("aria-expanded") === "true" ? closeMenu() : openMenu();
  });
  closeButtons.forEach((button) => button.addEventListener("click", closeMenu));
  drawer?.querySelectorAll("a").forEach((link) => link.addEventListener("click", closeMenu));
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && drawer?.classList.contains("is-open")) closeMenu();
    if (event.key !== "Tab" || !drawer?.classList.contains("is-open")) return;
    const focusable = [...drawer.querySelectorAll('a[href],button:not([disabled])')];
    if (!focusable.length) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  });

  if (!reducedMotion && "IntersectionObserver" in window) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -30px 0px" });
    document.querySelectorAll(".reveal").forEach((element) => observer.observe(element));
  } else {
    document.querySelectorAll(".reveal").forEach((element) => element.classList.add("is-visible"));
  }

  const stage = document.querySelector("[data-parallax-stage]");
  if (stage && !reducedMotion) {
    const finePointer = window.matchMedia("(pointer: fine)").matches;
    let pointerFrame = 0;
    let scrollFrame = 0;
    const clamp01 = (value) => Math.min(1, Math.max(0, value));

    const updateScrollMotion = () => {
      scrollFrame = 0;
      const bounds = stage.getBoundingClientRect();
      const documentTop = bounds.top + window.scrollY;
      const start = Math.max(0, documentTop - window.innerHeight * 0.58);
      const end = Math.max(start + 1, documentTop + bounds.height * 0.78);
      const progress = clamp01((window.scrollY - start) / (end - start));
      const angle = progress * Math.PI * 2;

      stage.style.setProperty("--scroll-turn", `${(progress * 360).toFixed(2)}deg`);
      stage.style.setProperty("--rear-orbit-x", `${(Math.sin(angle) * 22).toFixed(2)}px`);
      stage.style.setProperty("--middle-orbit-x", `${(Math.sin(angle + Math.PI) * 18).toFixed(2)}px`);
      stage.style.setProperty("--orbit-depth", `${(Math.cos(angle) * 12).toFixed(2)}px`);
      stage.style.setProperty("--scroll-lift", `${(Math.sin(angle / 2) * -5).toFixed(2)}px`);
      stage.style.setProperty("--scroll-roll", `${(Math.sin(angle) * 1.5).toFixed(2)}deg`);
    };

    const requestScrollMotion = () => {
      if (scrollFrame) return;
      scrollFrame = requestAnimationFrame(updateScrollMotion);
    };

    updateScrollMotion();
    window.addEventListener("scroll", requestScrollMotion, { passive: true });
    window.addEventListener("resize", requestScrollMotion, { passive: true });

    if (finePointer) {
      stage.addEventListener("pointermove", (event) => {
        if (pointerFrame) cancelAnimationFrame(pointerFrame);
        pointerFrame = requestAnimationFrame(() => {
          const bounds = stage.getBoundingClientRect();
          const x = clamp01((event.clientX - bounds.left) / bounds.width) - 0.5;
          const y = clamp01((event.clientY - bounds.top) / bounds.height) - 0.5;
          stage.style.setProperty("--pointer-turn", `${(x * 360).toFixed(2)}deg`);
          stage.style.setProperty("--pointer-x", `${(x * 38).toFixed(2)}px`);
          stage.style.setProperty("--pointer-y", `${(y * -18).toFixed(2)}px`);
          stage.style.setProperty("--photo-pitch", `${(y * -18).toFixed(2)}deg`);
          stage.style.setProperty("--tilt-x", `${(x * 3.8).toFixed(2)}deg`);
          stage.style.setProperty("--tilt-y", `${(y * -3.2).toFixed(2)}deg`);
        });
      });
      stage.addEventListener("pointerleave", () => {
        if (pointerFrame) cancelAnimationFrame(pointerFrame);
        stage.style.setProperty("--pointer-turn", "0deg");
        stage.style.setProperty("--pointer-x", "0px");
        stage.style.setProperty("--pointer-y", "0px");
        stage.style.setProperty("--photo-pitch", "0deg");
        stage.style.setProperty("--tilt-x", "0deg");
        stage.style.setProperty("--tilt-y", "0deg");
      });
    }
  }

  const dialog = document.querySelector("[data-gallery-dialog]");
  const dialogImage = dialog?.querySelector("img");
  const dialogCaption = dialog?.querySelector("[data-gallery-caption]");
  document.querySelectorAll("[data-gallery-open]").forEach((button) => {
    button.addEventListener("click", () => {
      if (!dialog || !dialogImage) return;
      dialogImage.src = button.dataset.fullImage || button.querySelector("img")?.src || "";
      dialogImage.alt = button.dataset.imageAlt || button.querySelector("img")?.alt || "Atölye fotoğrafı";
      if (dialogCaption) dialogCaption.textContent = button.dataset.caption || dialogImage.alt;
      dialog.showModal();
    });
  });
  dialog?.querySelector("[data-gallery-close]")?.addEventListener("click", () => dialog.close());
  dialog?.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.close();
  });

  const inquiryForm = document.querySelector("[data-whatsapp-form]");
  inquiryForm?.addEventListener("submit", (event) => {
    event.preventDefault();
    const formData = new FormData(inquiryForm);
    const vehicle = String(formData.get("vehicle") || "").trim();
    const details = String(formData.get("details") || "").trim();
    const parts = ["Merhaba, Olcaylar Kaporta ve Boya Servisi."];
    if (vehicle) parts.push(`Araç: ${vehicle}`);
    if (details) parts.push(`Talep: ${details}`);
    parts.push("Bilgi almak istiyorum.");
    const storedPhone = document.querySelector('a[href*="wa.me/"]')?.href.match(/wa\.me\/(\d+)/)?.[1] || "905071931930";
    const url = `https://wa.me/${storedPhone}?text=${encodeURIComponent(parts.join("\n"))}`;
    window.open(url, "_blank", "noopener,noreferrer");
  });

  document.querySelectorAll("[data-year]").forEach((node) => {
    node.textContent = String(new Date().getFullYear());
  });
})();
