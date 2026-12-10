/*
  Google Analytics 4 — тільки після згоди в банері.
  Без GA_ID нічого не показує й не завантажує. Збирає дані лише на vshanui.org
  (прев'ю й localhost показують банер, але gtag не вантажать).
*/
(() => {
  const GA_ID = "G-WFJW1J3PN0";
  const LIVE_HOST = "vshanui.org";
  const STORAGE_KEY = "vshanuy-analytics-consent";
  const CONSENT_DAYS = 180;

  if (!GA_ID) return;
  document.documentElement.classList.add("vshanuy-consent-ready");

  const script = document.currentScript;
  const rootUrl = (path) => (script?.src ? new URL(`../../../${path}`, script.src).href : path);

  const readConsent = () => {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
      if (!saved || Date.now() - saved.at > CONSENT_DAYS * 864e5) return null;
      return saved.value;
    } catch {
      return null;
    }
  };

  const saveConsent = (value) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ value, at: Date.now() }));
    } catch {
      /* private mode — choice lives until reload */
    }
  };

  let loaded = false;
  const loadAnalytics = () => {
    if (loaded || location.hostname !== LIVE_HOST) return;
    loaded = true;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function gtag() {
      window.dataLayer.push(arguments);
    };
    window.gtag("js", new Date());
    window.gtag("config", GA_ID, { anonymize_ip: true });
    const tag = document.createElement("script");
    tag.async = true;
    tag.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(GA_ID)}`;
    document.head.append(tag);
  };

  const track = (name, params) => {
    if (loaded && typeof window.gtag === "function") window.gtag("event", name, params);
  };

  document.addEventListener("click", (event) => {
    const link = event.target.closest?.('a[href*="send.monobank.ua"]');
    if (link) track("donate_click", { link_url: link.href, page_path: location.pathname });
  });
  document.addEventListener("vshanuy:form-sent", (event) => {
    track("generate_lead", { form_topic: event.detail?.topic || "" });
  });

  let banner = null;
  const closeBanner = () => {
    banner?.remove();
    banner = null;
  };

  const choose = (value) => {
    saveConsent(value);
    closeBanner();
    if (value === "granted") {
      loadAnalytics();
    } else if (loaded) {
      location.reload();
    }
  };

  const showBanner = () => {
    if (banner) return;
    banner = document.createElement("section");
    banner.className = "vshanuy-consent";
    banner.setAttribute("aria-label", "Згода на аналітику");
    banner.innerHTML = `
      <p class="vshanuy-consent__text">Ми використовуємо Google Analytics, щоб розуміти, які сторінки корисні. Дані збираємо лише з вашої згоди. <a href="${rootUrl("polityka-konfidentsiynosti.html")}">Політика конфіденційності</a></p>
      <div class="vshanuy-consent__actions">
        <button type="button" class="vshanuy-consent__button" data-consent="denied">Відхилити</button>
        <button type="button" class="vshanuy-consent__button" data-consent="granted">Дозволити</button>
      </div>`;
    banner.addEventListener("click", (event) => {
      const button = event.target.closest("[data-consent]");
      if (button) choose(button.dataset.consent);
    });
    document.body.append(banner);
  };

  window.vshanuyConsent = { open: showBanner };

  document.addEventListener("click", (event) => {
    if (event.target.closest?.("[data-consent-open]")) {
      event.preventDefault();
      showBanner();
    }
  });

  const start = () => {
    const consent = readConsent();
    if (consent === "granted") loadAnalytics();
    else if (consent === null) showBanner();
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", start, { once: true });
  } else {
    start();
  }
})();
