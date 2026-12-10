(() => {
  "use strict";

  const config = window.MEDICAL_MARC_CONFIG || {};
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const phone = String(config.phoneE164 || "+525652187978").trim();
  const whatsappContacts = Array.isArray(config.whatsappContacts) ? config.whatsappContacts : [];
  const waNumbers = whatsappContacts.filter(item => item && /^\d{11,13}$/.test(String(item.number || ""))).slice(0, 2);
  const defaultMessage = "Hola, Medical Marc. Quiero solicitar información y cotizar un servicio de ambulancia.";

  // Progressive section reveals: enhancement only; content remains visible without JS.
  const reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if ("IntersectionObserver" in window && !reduceMotion) {
    const motionTargets = $$(".section-heading, .service-feature, .service-mini, .coverage-card, .process-photo-wrap, .process-copy, .gallery-card, .quote-form, .faq-list details, .final-cta-inner, .landing-copy-block, .landing-side-card");
    motionTargets.forEach((element, index) => {
      element.classList.add("motion-reveal");
      element.style.setProperty("--motion-delay", ((index % 4) * 65) + "ms");
    });
    const revealObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          revealObserver.unobserve(entry.target);
        }
      });
    }, {threshold:0.12, rootMargin:"0px 0px -24px 0px"});
    motionTargets.forEach(element => revealObserver.observe(element));
  }

  const params = new URLSearchParams(location.search);

  // Google Tag Manager: only contact-intent events, never patient/form data.
  function trackLead(action) {
    if (!window.__medicalMarcGtmLoaded || !["call_click", "whatsapp_click", "quote_whatsapp_open"].includes(action)) return;
    window.dataLayer.push({event: action});
  }
  const consentBanner = $("#consent-banner");
  const consentKey = "medical_marc_ads_consent";
  let consent = "";
  try { consent = localStorage.getItem(consentKey) || ""; } catch (_) {}
  if (consent === "granted") window.medicalMarcLoadGTM?.();
  else if (consent !== "denied" && consentBanner) consentBanner.hidden = false;
  function setConsent(value) {
    try { localStorage.setItem(consentKey, value); } catch (_) {}
    if (consentBanner) consentBanner.hidden = true;
    if (value === "granted") window.medicalMarcLoadGTM?.();
  }
  $("#consent-accept")?.addEventListener("click", () => setConsent("granted"));
  $("#consent-reject")?.addEventListener("click", () => setConsent("denied"));
  $("#consent-reset")?.addEventListener("click", () => {
    try { localStorage.removeItem(consentKey); } catch (_) {}
    if (window.__medicalMarcGtmLoaded) {
      window.gtag("consent", "update", {ad_storage:"denied",ad_user_data:"denied",ad_personalization:"denied",analytics_storage:"denied"});
    }
    location.reload();
  });
  // Keep direct telephone links working even without measurement.
  $$("[data-call]").forEach(link => { link.href = "tel:" + phone; });
  document.addEventListener("click", event => {
    const link = event.target.closest?.('a[href^="tel:"]');
    if (link && link.getAttribute("href").replace(/[^+0-9]/g, "") === phone) trackLead("call_click");
  });

  // Accessible menu behavior for small screens.
  const menuButton = $("#menu-toggle");
  const nav = $("#primary-nav");
  function closeMenu() {
    if (!menuButton || !nav) return;
    menuButton.setAttribute("aria-expanded", "false");
    menuButton.setAttribute("aria-label", "Abrir menú");
    nav.classList.remove("open");
  }
  menuButton?.addEventListener("click", () => {
    const open = menuButton.getAttribute("aria-expanded") !== "true";
    menuButton.setAttribute("aria-expanded", String(open));
    menuButton.setAttribute("aria-label", open ? "Cerrar menú" : "Abrir menú");
    nav?.classList.toggle("open", open);
  });
  nav?.querySelectorAll("a").forEach(link => link.addEventListener("click", closeMenu));
  document.addEventListener("click", event => {
    if (nav?.classList.contains("open") && !nav.contains(event.target) && !menuButton?.contains(event.target)) closeMenu();
  });

  // Set local date minimum and support service prefill links.
  const dateInput = $("#service-date");
  if (dateInput) {
    const now = new Date();
    const localDate = new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
    dateInput.min = localDate;
  }
  const serviceSelect = $("#service-select");
  function prefillService(value) {
    if (!serviceSelect || !value) return;
    const match = [...serviceSelect.options].find(option =>
      option.value.toLowerCase() === value.toLowerCase() ||
      option.textContent.trim().toLowerCase() === value.toLowerCase()
    );
    if (match) { serviceSelect.value = match.value; serviceSelect.dispatchEvent(new Event("change", {bubbles:true})); }
  }
  $$("[data-prefill-service]").forEach(link => {
    link.addEventListener("click", () => prefillService(link.dataset.prefillService));
  });
  const serviceQuery = params.get("servicio");
  if (serviceQuery) prefillService(serviceQuery);
  const originQuery = params.get("origen");
  if (originQuery && $("#origin")) $("#origin").value = originQuery.slice(0, 150);

  // WhatsApp chooser: each number gets the same prepared message, never auto-sent.
  const waModal = $("#wa-modal");
  const waLinkOne = $("#wa-option-one");
  const waLinkTwo = $("#wa-option-two");
  const waClose = $("[data-close-wa]");
  let currentWaMessage = defaultMessage;
  let currentWaSource = "whatsapp";
  let waPreviousFocus = null;

  function waUrl(number, message) {
    return "https://wa.me/" + number + "?text=" + encodeURIComponent(message);
  }
  function updateWaLinks() {
    const contacts = waNumbers.length >= 2 ? waNumbers : [
      {label:"WhatsApp 1",display:"56 5218 7978",number:"525652187978"},
      {label:"WhatsApp 2",display:"55 1694 1187",number:"525516941187"}
    ];
    const [one, two] = contacts;
    if (waLinkOne && one) {
      waLinkOne.href = waUrl(one.number, currentWaMessage);
      const title = waLinkOne.querySelector("b");
      const subtitle = waLinkOne.querySelector("small");
      if (title) title.textContent = one.label || "WhatsApp 1";
      if (subtitle) subtitle.textContent = one.display || one.number;
      waLinkOne.hidden = false;
    }
    if (waLinkTwo && two) {
      waLinkTwo.href = waUrl(two.number, currentWaMessage);
      const title = waLinkTwo.querySelector("b");
      const subtitle = waLinkTwo.querySelector("small");
      if (title) title.textContent = two.label || "WhatsApp 2";
      if (subtitle) subtitle.textContent = two.display || two.number;
      waLinkTwo.hidden = false;
    }
  }
  function openWhatsApp(message = defaultMessage, source = "whatsapp") {
    if (!waModal) return;
    currentWaMessage = String(message || defaultMessage).slice(0, 1800);
    currentWaSource = source;
    waPreviousFocus = document.activeElement;
    updateWaLinks();
    waModal.hidden = false;
    document.body.classList.add("modal-open");
    waClose?.focus({preventScroll:true});
  }
  function closeWhatsApp() {
    if (!waModal || waModal.hidden) return;
    waModal.hidden = true;
    document.body.classList.remove("modal-open");
    if (waPreviousFocus?.isConnected) waPreviousFocus.focus({preventScroll:true});
  }
  $$("[data-whatsapp-open]").forEach(button => {
    button.addEventListener("click", event => {
      event.preventDefault();
      openWhatsApp(button.dataset.waMessage || defaultMessage, button.dataset.waSource || "whatsapp");
    });
  });
  waClose?.addEventListener("click", closeWhatsApp);
  waModal?.addEventListener("click", event => {
    if (event.target === waModal) closeWhatsApp();
  });
  [waLinkOne, waLinkTwo].forEach(link => link?.addEventListener("click", () => {
    trackLead(currentWaSource === "quote" ? "quote_whatsapp_open" : "whatsapp_click");
    closeWhatsApp();
  }));

  // Quote form: prepare a structured WhatsApp message and let the visitor choose a line.
  const quoteForm = $("#quote-form");
  const formStatus = $("#form-status");
  const formError = $("#form-error");
  const currency = new Intl.NumberFormat("es-MX", {style:"currency", currency:"MXN"});
  function quoteEstimate(data) {
    const rate = config.quoteRates?.[String(data.get("service") || "")];
    const km = Number(data.get("distance"));
    if (!rate || !Number.isFinite(rate.base) || !Number.isFinite(rate.perKm) || rate.base < 0 || rate.perKm < 0 || !(km > 0 && km <= 5000)) return null;
    return Math.max(Number(rate.minimum || 0), rate.base + rate.perKm * km);
  }
  function updateQuote() {
    if (!quoteForm) return;
    const data = new FormData(quoteForm);
    const result = quoteEstimate(data);
    const price = $("#mm-estimate-price");
    const summary = $("#mm-estimate-summary");
    if (price) price.textContent = result === null ? "Por confirmar con el equipo" : currency.format(result) + " MXN (orientativo)";
    if (summary) summary.textContent = [data.get("service") || "Selecciona un servicio", data.get("origin") && "Origen indicado", data.get("destination") && "Destino indicado", Number(data.get("distance")) > 0 && Number(data.get("distance")) <= 5000 && (data.get("distance") + " km aprox."), data.get("date")].filter(Boolean).join(" · ");
    const progress = $(".form-progress i");
    const count = [data.get("name"), data.get("phone"), data.get("service"), data.get("privacy")].filter(Boolean).length;
    if (progress) progress.style.width = (count * 25) + "%";
  }
  quoteForm?.addEventListener("input", updateQuote);
  quoteForm?.addEventListener("change", updateQuote);
  updateQuote();
  function buildQuoteMessage(data) {
    const parts = [
      "SOLICITUD DE COTIZACIÓN · MEDICAL MARC",
      "Hola, quiero cotizar un servicio de ambulancia.",
      "Nombre: " + (data.get("name") || ""),
      "Teléfono: " + (data.get("phone") || ""),
      "Servicio: " + (data.get("service") || ""),
      data.get("origin") ? "Origen: " + data.get("origin") : "",
      data.get("destination") ? "Destino: " + data.get("destination") : "",
      data.get("date") ? "Fecha: " + data.get("date") : "",
      data.get("time") ? "Horario: " + data.get("time") : "",
      data.get("mobility") ? "Apoyo de movilidad: " + data.get("mobility") : "",
      data.get("details") ? "Detalles logísticos: " + data.get("details") : "",
      "Solicito confirmar cotización, disponibilidad y características del servicio."
    ];
    if (data.get("distance")) parts.push("Distancia aproximada indicada: " + data.get("distance") + " km");
    const estimate = quoteEstimate(data);
    if (estimate !== null) parts.push("Estimación orientativa: " + currency.format(estimate) + " MXN; sujeta a confirmación.");
    return parts.filter(Boolean).join("\n");
  }
  quoteForm?.addEventListener("submit", event => {
    event.preventDefault();
    if (formError) { formError.hidden = true; formError.textContent = ""; }
    if (!quoteForm.checkValidity()) {
      if (formError) {
        formError.textContent = "Completa los campos obligatorios y acepta el aviso de privacidad para continuar.";
        formError.hidden = false;
      }
      quoteForm.reportValidity();
      return;
    }
    const data = new FormData(quoteForm);
    const digits = String(data.get("phone") || "").replace(/\D/g, "");
    if (digits.length < 10 || digits.length > 13) {
      if (formError) {
        formError.textContent = "Escribe un teléfono de contacto válido (de 10 a 13 dígitos).";
        formError.hidden = false;
      }
      quoteForm.elements.phone.focus();
      return;
    }
    const message = buildQuoteMessage(data);
    if (formStatus) formStatus.textContent = "Selecciona el WhatsApp de destino. El mensaje quedará preparado para que lo revises y pulses Enviar.";
    openWhatsApp(message, "quote");
  });

  // Optional geolocation helper. It only fills the origin field after explicit tap.
  const locationButton = $("#use-location");
  const originInput = $("#origin");
  locationButton?.addEventListener("click", () => {
    const note = formStatus;
    if (!navigator.geolocation) {
      if (note) note.textContent = "Este navegador no permite compartir ubicación. Escribe el hospital, colonia o dirección de origen.";
      return;
    }
    locationButton.disabled = true;
    locationButton.textContent = "Obteniendo ubicación…";
    navigator.geolocation.getCurrentPosition(position => {
      const lat = position.coords.latitude.toFixed(5);
      const lon = position.coords.longitude.toFixed(5);
      if (originInput) { originInput.value = "Mi ubicación aproximada: https://maps.google.com/?q=" + lat + "," + lon; updateQuote(); }
      locationButton.disabled = false;
      locationButton.innerHTML = '<svg aria-hidden="true"><use href="#i-pin"/></svg> Usar mi ubicación';
      if (note) note.textContent = "Ubicación agregada al origen. Revísala antes de compartir tu solicitud.";
    }, () => {
      locationButton.disabled = false;
      locationButton.innerHTML = '<svg aria-hidden="true"><use href="#i-pin"/></svg> Usar mi ubicación';
      if (note) note.textContent = "No se pudo obtener la ubicación. Puedes escribir manualmente hospital, colonia o dirección.";
    }, {enableHighAccuracy:false, timeout:10000, maximumAge:60000});
  });

  // Floating contact popover.
  const floatingButton = $("#floating-contact-button");
  const floatingMenu = $("#floating-contact-menu");
  function closeFloatingMenu() {
    if (!floatingMenu || !floatingButton) return;
    floatingMenu.hidden = true;
    floatingButton.setAttribute("aria-expanded", "false");
  }
  floatingButton?.addEventListener("click", () => {
    const open = floatingMenu?.hidden;
    if (!floatingMenu) return;
    floatingMenu.hidden = !open;
    floatingButton.setAttribute("aria-expanded", String(Boolean(open)));
  });
  floatingMenu?.querySelectorAll("a,button").forEach(el => el.addEventListener("click", () => {
    if (el.matches("[data-whatsapp-open]")) closeFloatingMenu();
    else { closeFloatingMenu(); closeMenu(); }
  }));
  document.addEventListener("click", event => {
    if (floatingMenu && !floatingMenu.hidden && !floatingMenu.contains(event.target) && !floatingButton?.contains(event.target)) closeFloatingMenu();
  });


  // Gallery lightbox: uses the supplied Medical Marc campaign images.
  const galleryModal = $("#gallery-modal");
  const galleryImage = $("#gallery-modal-image");
  const galleryCaption = $("#gallery-modal-caption");
  const galleryClose = $("[data-close-gallery]");
  let galleryPreviousFocus = null;
  function openGallery(button) {
    if (!galleryModal || !galleryImage) return;
    const source = button.dataset.gallerySrc || "";
    if (!source) return;
    galleryPreviousFocus = document.activeElement;
    galleryImage.src = source;
    galleryImage.alt = button.dataset.galleryAlt || "";
    const caption = button.querySelector(".gallery-caption b");
    if (galleryCaption) galleryCaption.textContent = caption ? caption.textContent : galleryImage.alt;
    galleryModal.hidden = false;
    document.body.classList.add("modal-open");
    galleryClose?.focus({preventScroll:true});
  }
  function closeGallery() {
    if (!galleryModal || galleryModal.hidden) return;
    galleryModal.hidden = true;
    if (galleryImage) galleryImage.removeAttribute("src");
    document.body.classList.remove("modal-open");
    if (galleryPreviousFocus?.isConnected) galleryPreviousFocus.focus({preventScroll:true});
  }
  $$("[data-gallery-open]").forEach(button => button.addEventListener("click", event => { if (!galleryModal || !galleryImage || !button.dataset.gallerySrc) return; event.preventDefault(); openGallery(button); }));
  galleryClose?.addEventListener("click", closeGallery);
  galleryModal?.addEventListener("click", event => {
    if (event.target === galleryModal) closeGallery();
  });

  // MARC Assistant: local FAQ intent matching; no external AI calls and no live dispatch.
  const assistantModal = $("#assistant-modal");
  const assistantClose = $("[data-close-assistant]");
  const assistantLog = $("#assistant-log");
  const assistantForm = $("#assistant-form");
  const assistantInput = $("#assistant-input");
  let assistantPreviousFocus = null;

  function openAssistant() {
    if (!assistantModal) return;
    assistantPreviousFocus = document.activeElement;
    assistantModal.hidden = false;
    document.body.classList.add("modal-open");
    assistantInput?.focus({preventScroll:true});
    trackLead("assistant_open");
  }
  function closeAssistant() {
    if (!assistantModal || assistantModal.hidden) return;
    assistantModal.hidden = true;
    document.body.classList.remove("modal-open");
    if (assistantPreviousFocus?.isConnected) assistantPreviousFocus.focus({preventScroll:true});
  }
  $$("[data-assistant-open]").forEach(button => {
    button.addEventListener("click", event => {
      event.preventDefault();
      closeMenu();
      openAssistant();
    });
  });
  assistantClose?.addEventListener("click", closeAssistant);
  assistantModal?.addEventListener("click", event => {
    if (event.target === assistantModal) closeAssistant();
  });
  $$("[data-close-assistant-link]").forEach(link => link.addEventListener("click", () => closeAssistant()));

  function normalize(text) {
    return String(text || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();
  }
  function classifyQuestion(raw) {
    const text = normalize(raw);
    const has = regex => regex.test(text);
    if (has(/no respira|sin respirar|inconsciente|no despierta|convulsion|paro cardiaco|dolor.*pecho|se desangra|accidente grave|riesgo de muerte|se esta ahogando|asfixia|emergencia vital/)) {
      return {urgent:true,topic:"emergencia",answer:"Esto puede ser una emergencia vital. Llama al 911 ahora, indica tu ubicación y sigue las instrucciones del operador. Este asistente no es un servicio de urgencias ni puede enviar ambulancias. No esperes una cotización."};
    }
    if (has(/precio|costo|cuanto cuesta|tarifa|cotiz|presupuesto/)) {
      return {topic:"cotizacion",answer:"El costo depende del origen, destino, distancia, fecha, tipo de unidad y apoyo requerido. No publico tarifas estimadas ni precios inventados. Puedes preparar una solicitud con la ruta y el equipo que necesitas para que Medical Marc confirme una cotización."};
    }
    if (has(/foraneo|foranea|otro estado|otra ciudad|larga distancia|fuera de cdmx|provincia/)) {
      return {topic:"traslado foraneo",answer:"Puedes solicitar una cotización para un traslado foráneo con origen en Ciudad de México. Indica ciudad de destino, fecha, tipo de traslado y apoyo de movilidad. La ruta, disponibilidad y condiciones se confirman con Medical Marc."};
    }
    if (has(/edomex|estado de mexico|naucalpan|tlalnepantla|huixquilucan|atizapan|cuautitlan|ecatepec|izcalli|cobertura|zona|municipio|alcaldia/)) {
      return {topic:"cobertura",answer:"Puedes solicitar la revisión de rutas en CDMX y municipios del Estado de México. Comparte alcaldía o municipio, origen, destino y fecha. La atención se confirma según la ruta y la disponibilidad operativa."};
    }
    if (has(/evento|concierto|festival|rodaje|deportivo|empresa|cobertura medica/)) {
      return {topic:"eventos",answer:"Para solicitar cobertura médica de un evento, comparte sede, fecha, horarios, duración y características generales del evento. Medical Marc revisará los datos y confirmará si puede preparar una propuesta."};
    }
    if (has(/enfermer|cuidadora|cuidados a domicilio|acompanamiento hospitalario|acompanamiento de enfermeria|monitoreo/)) {
      return {topic:"enfermeras cuidadoras",answer:"Puedes solicitar información sobre enfermeras cuidadoras, cuidados a domicilio y acompañamiento hospitalario. Comparte la zona, fecha, horario y tipo general de apoyo que necesitas. El alcance, la disponibilidad y las condiciones se confirman directamente con Medical Marc. Evita enviar diagnósticos o expedientes médicos por este chat."};
    }
    if (has(/hospital|alta medica|domicilio|casa|clinica|traslado|paciente|camilla|silla de ruedas|movilidad/)) {
      return {topic:"traslado hospitalario",answer:"Para cotizar un traslado hospitalario o de domicilio a hospital, comparte el origen, destino, fecha, horario y apoyo de movilidad requerido. Evita incluir diagnósticos o expedientes médicos en el chat."};
    }
    if (has(/disponibilidad|cuanto tarda|llega|tiempo de llegada|ahora|hoy|24 horas|24\/7/)) {
      return {topic:"disponibilidad",answer:"No tengo acceso a la ubicación ni disponibilidad en tiempo real de las unidades. Para consultar un servicio, llama al 56 5218 7978 o prepara un mensaje por WhatsApp con tu ruta."};
    }
    if (has(/hola|buenas|contacto|telefono|whatsapp|como puedo solicitar/)) {
      return {topic:"contacto",answer:"Puedes llamar directamente al 56 5218 7978 o elegir uno de los dos números de WhatsApp. Si necesitas cotizar, comparte tipo de servicio, origen, destino y fecha."};
    }
    return {topic:"general",answer:"No tengo una respuesta verificada para esa pregunta. Puedo orientarte sobre traslados hospitalarios, rutas foráneas, cobertura, eventos y cotizaciones. Para confirmar una condición específica, comunícate con Medical Marc."};
  }
  function addAssistantMessage(text, role = "bot", options = {}) {
    if (!assistantLog) return;
    const message = document.createElement("div");
    message.className = "assistant-message " + (role === "user" ? "assistant-message-user" : "assistant-message-bot");
    if (options.urgent) message.classList.add("assistant-message-alert");
    const paragraph = document.createElement("p");
    paragraph.textContent = text;
    message.appendChild(paragraph);
    if (role === "bot") {
      const actions = document.createElement("div");
      actions.className = "assistant-message-actions";
      if (options.urgent) {
        const emergency = document.createElement("a");
        emergency.href = "tel:911";
        emergency.textContent = "Llamar al 911";
        actions.appendChild(emergency);
      } else {
        const quote = document.createElement("a");
        quote.href = "#cotizar";
        quote.textContent = "Preparar cotización";
        quote.addEventListener("click", () => closeAssistant());
        actions.appendChild(quote);
        const wa = document.createElement("button");
        wa.type = "button";
        wa.textContent = "Elegir WhatsApp";
        wa.addEventListener("click", () => {
          closeAssistant();
          openWhatsApp("Hola, Medical Marc. Tengo una consulta sobre " + (options.topic || "sus servicios") + ". ¿Me pueden orientar?", "whatsapp");
        });
        actions.appendChild(wa);
      }
      message.appendChild(actions);
    }
    assistantLog.appendChild(message);
    while (assistantLog.children.length > 24) assistantLog.firstElementChild.remove();
    assistantLog.scrollTop = assistantLog.scrollHeight;
  }
  function askAssistant(question) {
    const value = String(question || "").trim().slice(0, 260);
    if (!value) return;
    addAssistantMessage(value, "user");
    const response = classifyQuestion(value);
    addAssistantMessage(response.answer, "bot", response);
  }
  assistantForm?.addEventListener("submit", event => {
    event.preventDefault();
    const value = assistantInput?.value || "";
    if (!value.trim()) return;
    assistantInput.value = "";
    askAssistant(value);
    assistantInput.focus({preventScroll:true});
  });
  $$("[data-ask]").forEach(button => button.addEventListener("click", () => askAssistant(button.dataset.ask)));

  // Dialog keyboard support: Escape closes the active modal.
  document.addEventListener("keydown", event => {
    if (event.key !== "Escape") return;
    if (assistantModal && !assistantModal.hidden) closeAssistant();
    else if (galleryModal && !galleryModal.hidden) closeGallery();
    else if (waModal && !waModal.hidden) closeWhatsApp();
    else { closeFloatingMenu(); closeMenu(); }
  });

  // Year, footer and optional PWA service worker.
  const year = $("#year");
  if (year) year.textContent = new Date().getFullYear();
  if ("serviceWorker" in navigator && /^https?:$/.test(location.protocol)) {
    window.addEventListener("load", () => {
      navigator.serviceWorker.getRegistration().then(reg => { if (reg && reg.scope === new URL("./", location.href).href) return reg.update(); }).catch(() => {});
    }, {once:true});
  }
})();
