(() => {
  const rootPrefix = (() => {
    if (typeof window.__VSHANUY_SITE_ROOT__ === "string") return window.__VSHANUY_SITE_ROOT__;
    const src = document.currentScript?.src;
    if (!src) return "";
    const root = new URL("../../../", src).pathname;
    const path = window.location.pathname;
    if (!path.startsWith(root)) return "";
    return "../".repeat(path.slice(root.length).split("/").length - 1);
  })();

  const footerMarkup = `
    <footer class="vshanuy-site-footer" aria-label="Нижня навігація та контакти">
      <div class="vshanuy-site-footer__guides" aria-hidden="true">
        <span></span><span></span><span></span><span></span>
      </div>
      <div class="vshanuy-site-footer__grid">
        <section class="vshanuy-site-footer__column vshanuy-site-footer__column--brand" aria-label="Вшануй">
          <div class="vshanuy-site-footer__brand-lockup">
            <a class="vshanuy-site-footer__wordmark" href="${rootPrefix || "./"}" aria-label="Вшануй. 09:00 — на головну">
              <img src="${rootPrefix}_next/static/media/vshanuy-original-logo.svg" alt="">
            </a>
            <p class="vshanuy-site-footer__motto">Памʼятай про полеглих<br>допомагай живим</p>
          </div>
          <a class="vshanuy-site-footer__cta" href="${rootPrefix}pidtrymaty.html">Підтримати <span aria-hidden="true">→</span></a>
        </section>

        <nav class="vshanuy-site-footer__column vshanuy-site-footer__column--sections vshanuy-site-footer__column--sections-primary" aria-label="Про нас">
          <div class="vshanuy-site-footer__stack">
            <ul class="vshanuy-site-footer__links">
              <li><a href="${rootPrefix}pro-nas.html">Місія та цінності</a></li>
              <li><span class="vshanuy-dead-link">Звіт про діяльність</span></li>
              <li><a href="${rootPrefix}kontakty.html">Контакти</a></li>
            </ul>
          </div>
          <p class="vshanuy-site-footer__column-foot">© 2026 Вшануй</p>
        </nav>

        <nav class="vshanuy-site-footer__column vshanuy-site-footer__column--sections vshanuy-site-footer__column--sections-secondary" aria-label="Діяльність">
          <ul class="vshanuy-site-footer__links">
            <li><a href="${rootPrefix}diyalnist.html">Напрями роботи</a></li>
            <li><a href="${rootPrefix}proekty.html">Проєкти</a></li>
            <li><a href="${rootPrefix}chekafest.html">ЧекаFest</a></li>
            <li><a href="${rootPrefix}posibnyky/">Гайди</a></li>
            <li><a href="${rootPrefix}materialy.html">Публікації</a></li>
          </ul>
          <a class="vshanuy-site-footer__column-foot" href="${rootPrefix}polityka-konfidentsiynosti.html">Політика конфіденційності</a>
        </nav>

        <section class="vshanuy-site-footer__column vshanuy-site-footer__column--support" aria-label="Долучитися">
          <div class="vshanuy-site-footer__contacts">
            <ul class="vshanuy-site-footer__links" aria-label="Долучитися">
              <li><a href="${rootPrefix}pidtrymaty.html">Підтримати</a></li>
              <li><a href="${rootPrefix}merch.html">Купити мерч</a></li>
              <li><a href="${rootPrefix}spivpratsya.html">Співпраця</a></li>
              <li><a href="${rootPrefix}partnery.html">Партнери</a></li>
            </ul>
          </div>
          <div class="vshanuy-site-footer__support-foot">
            <div class="vshanuy-site-footer__developer">
              <a href="https://opentech.softserveinc.com/" target="_blank" rel="noopener noreferrer" aria-label="OpenTech, Pro Bono Program, Founded by SoftServe">
                <img src="${rootPrefix}_next/static/media/opentech-pro-bono.png?v=2" alt="" width="1024" height="114">
              </a>
            </div>
          </div>
        </section>

        <div class="vshanuy-site-footer__legal">
          <div class="vshanuy-site-footer__legal-text">
            <p class="vshanuy-site-footer__legal-copy">© 2026 Вшануй</p>
            <a class="vshanuy-site-footer__legal-policy" href="${rootPrefix}polityka-konfidentsiynosti.html">Політика конфіденційності</a>
          </div>
          <div class="vshanuy-site-footer__developer vshanuy-site-footer__legal-developer">
            <a href="https://opentech.softserveinc.com/" target="_blank" rel="noopener noreferrer" aria-label="OpenTech, Pro Bono Program, Founded by SoftServe">
              <img src="${rootPrefix}_next/static/media/opentech-pro-bono.png?v=2" alt="" width="1024" height="114">
            </a>
          </div>
        </div>
      </div>
    </footer>
  `;

  /** Rebuild project track if hydration nested cards inside each other. */
  const fixProjectsTrack = () => {
    const section = document.querySelector(
      'section[data-block-type="blockSelectedProjects"]',
    );
    if (!section) return false;

    const flex = section.querySelector(".will-change-transform");
    if (!flex) return false;

    const nestedCount = section.querySelectorAll(
      'a[class*="group/link"] a[class*="group/link"]',
    ).length;
    if (!nestedCount && section.dataset.vshanuyProjectsFixed === "1") {
      return true;
    }
    if (!nestedCount) {
      section.dataset.vshanuyProjectsFixed = "1";
      return true;
    }

    const byHref = new Map();
    section.querySelectorAll('a[href*="napryamky/"]').forEach((anchor) => {
      const href = anchor.getAttribute("href");
      if (!href) return;
      // Keep the outermost occurrence for each href
      if (!byHref.has(href) || anchor.querySelector('a[href*="napryamky/"]')) {
        byHref.set(href, anchor);
      }
    });

    const cards = [...byHref.values()].map((anchor) => {
      const clone = anchor.cloneNode(true);
      clone.querySelectorAll('a[href*="napryamky/"]').forEach((child) => {
        child.remove();
      });
      // MotionReveal opacity may never fire on cloned nodes
      clone.querySelectorAll("span[style]").forEach((span) => {
        span.style.opacity = "1";
        span.style.transform = "none";
      });
      return clone;
    });

    flex.replaceChildren(
      ...cards.map((card, index) => {
        const slide = document.createElement("div");
        slide.className = "group/slide flex-[0_0_50%] lg:flex-[0_0_25%]";
        const pad = document.createElement("div");
        pad.className = "p-4";
        if (index === 0) pad.classList.add("group-first/slide:pl-0");
        if (index === cards.length - 1) pad.classList.add("group-last/slide:pr-0");
        pad.appendChild(card);
        slide.appendChild(pad);
        return slide;
      }),
    );

    section.dataset.vshanuyProjectsFixed = "1";
    window.dispatchEvent(new Event("resize"));
    return true;
  };

  const mount = () => {
    document.querySelector(".about-vshanuy")?.closest("section")?.setAttribute("id", "about");
    document
      .querySelector('section[data-block-type="blockSelectedProjects"]')
      ?.setAttribute("id", "projects");
    document
      .querySelector('section[data-block-type="blockArticleOverview"]')
      ?.setAttribute("id", "articles");
    document.querySelector(".vshanuy-partners")?.setAttribute("id", "partners");

    fixProjectsTrack();

    if (document.querySelector("footer.vshanuy-site-footer")) return true;
    const currentFooter = [...document.querySelectorAll("footer")].find(
      (footer) => !footer.closest("article, blockquote"),
    );
    if (!currentFooter) return false;

    const template = document.createElement("template");
    template.innerHTML = footerMarkup.trim();
    currentFooter.replaceWith(template.content.firstElementChild);
    return true;
  };

  const start = () => {
    mount();
    const observer = new MutationObserver(mount);
    observer.observe(document.body, { childList: true, subtree: true });
    window.setTimeout(() => observer.disconnect(), 10000);
    // Hydration can finish after first paint — re-check a few times
    [300, 800, 1600, 3000].forEach((ms) => {
      window.setTimeout(fixProjectsTrack, ms);
    });
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", start, { once: true });
  } else {
    start();
  }
})();
