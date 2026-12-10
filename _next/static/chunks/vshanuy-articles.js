(() => {
  const replacements = {
    "7974a72876383dbc854755d31ec0653d6353dff9": "vshanuy-blog-dnipro.jpg",
    "9d0904fa69d33e2132c2a9b01218b2e81ceecb0f": "vshanuy-blog-pamyat.jpg",
    "63ae489882bfa558c9ff8677257bca254bcd7508": "vshanuy-blog-tablichky.jpg",
  };

  const mediaUrl = (filename) => {
    const css = document.querySelector('link[href*="font-overrides.css"]');
    if (css?.href) {
      try {
        return new URL(`../media/${filename}`, css.href).href;
      } catch {
        /* fall through */
      }
    }
    return `_next/static/media/${filename}`;
  };

  const urls = Object.fromEntries(
    Object.entries(replacements).map(([hash, file]) => [hash, mediaUrl(file)]),
  );

  const siteRoot = () => {
    if (typeof window.__VSHANUY_SITE_ROOT__ === "string") {
      return window.__VSHANUY_SITE_ROOT__;
    }
    return "";
  };

  const articlePhotos = [
    {
      hrefPart: "istoriya-khvylyny-movchannya",
      file: "vshanuy-material-istoriya.jpg",
      alt: "",
    },
    {
      hrefPart: "yak-vshanuvaty-u-den-pamyati",
      file: "vshanuy-material-den-pamyati.jpg",
      alt: "",
    },
    {
      hrefPart: "dlya-choho-pamyatayesh-ty",
      file: "vshanuy-material-dlya-choho.jpg?v=20261027a",
      alt: "",
    },
  ];

  const applyPhotos = (section) => {
    section.querySelectorAll("img").forEach((img) => {
      const src = img.currentSrc || img.getAttribute("src") || "";
      const hash = Object.keys(urls).find((h) => src.includes(h));
      if (!hash) return;
      const next = urls[hash];
      if (!next || src.includes(replacements[hash])) return;
      img.removeAttribute("srcset");
      img.src = next;
    });
  };

  const ensureMediaPhoto = (section, cards) => {
    const carousel = section.querySelector("#article-overview-carousel");
    if (!carousel) return;

    let stage = carousel.querySelector(".vshanuy-articles__photo");
    if (!stage) {
      stage = document.createElement("div");
      stage.className = "vshanuy-articles__photo";
      carousel.replaceChildren(stage);

      articlePhotos.forEach((photo, index) => {
        const img = document.createElement("img");
        img.src = mediaUrl(photo.file);
        img.alt = photo.alt;
        img.decoding = "async";
        img.loading = index === 0 ? "eager" : "lazy";
        if (index === 0) img.classList.add("is-active");
        img.dataset.article = photo.hrefPart;
        stage.append(img);
      });
    }

    const activate = (hrefPart, activeCard) => {
      stage.querySelectorAll("img").forEach((img) => {
        img.classList.toggle("is-active", img.dataset.article === hrefPart);
      });
      cards.forEach((card) => {
        card.classList.toggle("is-active", card === activeCard);
      });
    };

    const hasActive = cards.some((card) => card.classList.contains("is-active"));
    if (!hasActive && cards[0]) {
      cards[0].classList.add("is-active");
    }

    cards.forEach((card) => {
      if (card.dataset.vshanuyPhotoBound === "1") return;
      card.dataset.vshanuyPhotoBound = "1";
      const href = card.getAttribute("href") || "";
      const match = articlePhotos.find((p) => href.includes(p.hrefPart));
      if (!match) return;
      const show = () => activate(match.hrefPart, card);
      card.addEventListener("mouseenter", show);
      card.addEventListener("focusin", show);
    });
  };

  const normalizeCard = (card) => {
    card.className =
      "vshanuy-articles__card flex flex-col gap-y-24 p-8 lg:p-24 h-full";
    card.querySelectorAll("p, h3").forEach((el) => {
      el.classList.remove(
        "text-base-brown",
        "text-base-stone-100",
        "lg:text-base-brown",
        "lg:text-base-stone-100",
        "text-base-black",
        "text-base-white",
      );
    });
    card.querySelectorAll("picture, img").forEach((el) => el.remove());
    return card;
  };

  const uniqueArticleLinks = (root) => {
    const seen = new Set();
    const out = [];
    root.querySelectorAll('a[href*="materialy/"]').forEach((a) => {
      const href = a.getAttribute("href") || "";
      if (!href || seen.has(href)) return;
      seen.add(href);
      out.push(normalizeCard(a.cloneNode(true)));
    });
    return out;
  };

  /* < 1024: картки — слайдер зі своїм фото; ‹ › і лічильник під ним. */
  const addCardPhotos = (cards) => {
    cards.forEach((card) => {
      if (card.querySelector(".vshanuy-articles__card-photo")) return;
      const href = card.getAttribute("href") || "";
      const match = articlePhotos.find((p) => href.includes(p.hrefPart));
      if (!match) return;
      const figure = document.createElement("span");
      figure.className = "vshanuy-articles__card-photo";
      const img = document.createElement("img");
      img.src = mediaUrl(match.file);
      img.alt = "";
      img.loading = "lazy";
      img.decoding = "async";
      figure.append(img);
      card.prepend(figure);
    });
  };

  const arrow = (dir) =>
    dir === "prev"
      ? '<svg viewBox="0 0 8 8" aria-hidden="true" focusable="false"><path d="M5.5 1 2.5 4l3 3" fill="none" stroke="currentColor" stroke-width="1.2"/></svg>'
      : '<svg viewBox="0 0 8 8" aria-hidden="true" focusable="false"><path d="m2.5 1 3 3-3 3" fill="none" stroke="currentColor" stroke-width="1.2"/></svg>';

  const setupSlider = (stack) => {
    const cards = [...stack.children];
    if (cards.length < 2 || stack.nextElementSibling?.classList.contains("vshanuy-articles__nav")) return;

    const nav = document.createElement("div");
    nav.className = "vshanuy-articles__nav";
    nav.innerHTML = `
      <button type="button" class="vshanuy-articles__arrow" data-articles-prev aria-label="Попередня публікація">${arrow("prev")}</button>
      <span class="vshanuy-articles__count" aria-live="polite"></span>
      <button type="button" class="vshanuy-articles__arrow" data-articles-next aria-label="Наступна публікація">${arrow("next")}</button>`;
    stack.after(nav);

    const prev = nav.querySelector("[data-articles-prev]");
    const next = nav.querySelector("[data-articles-next]");
    const count = nav.querySelector(".vshanuy-articles__count");
    let index = 0;
    let frame = 0;

    const visible = () =>
      Math.max(1, Math.round(stack.clientWidth / (cards[0].offsetWidth || 1)));
    const lastIndex = () => Math.max(0, cards.length - visible());

    const render = () => {
      const shown = visible();
      const first = index + 1;
      const last = Math.min(cards.length, index + shown);
      count.textContent = `${shown > 1 ? `${first}–${last}` : first} / ${cards.length}`;
      prev.disabled = index === 0;
      next.disabled = index >= lastIndex();
    };

    const goTo = (i) => {
      index = Math.max(0, Math.min(lastIndex(), i));
      const smooth = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      stack.scrollTo({ left: cards[index].offsetLeft - stack.offsetLeft, behavior: smooth ? "smooth" : "auto" });
      render();
    };

    stack.addEventListener("scroll", () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const width = cards[0].offsetWidth || 1;
        index = Math.max(0, Math.min(lastIndex(), Math.round(stack.scrollLeft / width)));
        render();
      });
    }, { passive: true });

    window.addEventListener("resize", render, { passive: true });
    prev.addEventListener("click", () => goTo(index - 1));
    next.addEventListener("click", () => goTo(index + 1));
    render();
  };

  const layoutSection = (section) => {
    if (section.dataset.vshanuyArticlesLayout === "1") return;

    const grid = section.querySelector(".grid.grid-cols-1.lg\\:grid-cols-4");
    if (!grid) return;

    const mediaCol = grid.querySelector(":scope > .mb-96");
    const listCol = grid.querySelector(":scope > .lg\\:col-start-4");
    if (!mediaCol || !listCol) return;

    const introSpans = [...mediaCol.querySelectorAll(":scope > span.block")];
    const carousel = mediaCol.querySelector("#article-overview-carousel");
    if (!introSpans.length || !carousel) return;

    const cards = uniqueArticleLinks(listCol);
    if (!cards.length) return;

    const intro = document.createElement("div");
    intro.className = "vshanuy-articles__intro";
    introSpans.forEach((span) => intro.append(span));

    const label = intro.querySelector("h2");
    const title = intro.querySelector("h3");
    if (label) {
      label.classList.add("vshanuy-articles__label");
      const labelRaw = (label.textContent || "").replace(/\s+/g, " ").trim();
      if (/^блог$/i.test(labelRaw)) label.textContent = "Публікації";
    }
    if (title) {
      title.classList.add("vshanuy-articles__title", "text-title-40", "text-balance");
      title.classList.remove("lg:text-title-20", "text-title-20");
      title.id = title.id || "vshanuy-articles-title";
      section.setAttribute("aria-labelledby", title.id);
      const raw = (title.textContent || "").replace(/\s+/g, " ").trim();
      if (raw.replace(/['’]/g, "ʼ") === "Як памʼять живе у практиках, діях, місцях") {
        title.textContent = "Як памʼять живе\nу практиках, діях, місцях";
      }
    }

    mediaCol.classList.add("vshanuy-articles__media");
    listCol.classList.add("vshanuy-articles__list");

    const stack = document.createElement("div");
    stack.className = "vshanuy-articles__stack";
    cards.forEach((card) => stack.append(card));

    const cta = document.createElement("a");
    cta.className = "vshanuy-articles__all";
    cta.href = `${siteRoot()}materialy.html`;
    cta.textContent = "Усі публікації";
    cta.setAttribute("data-vshanuy-no-nav", "");

    listCol.replaceChildren(stack);
    addCardPhotos(cards);
    setupSlider(stack);
    /* CTA — окремий рядок сітки, щоб фото = висота лише карток */
    cta.classList.add("vshanuy-articles__all--grid");
    grid.prepend(intro);
    listCol.after(cta);
    ensureMediaPhoto(section, cards);

    section.dataset.vshanuyArticlesLayout = "1";
    section.classList.add("vshanuy-articles--ready");
  };

  const apply = () => {
    const section =
      document.querySelector("#articles") ||
      document.querySelector('section[data-block-type="blockArticleOverview"]');
    if (!section) return;
    layoutSection(section);
    applyPhotos(section);
    const stack = section.querySelectorAll(".vshanuy-articles__stack > a");
    if (stack.length) ensureMediaPhoto(section, [...stack]);
  };

  const start = () => {
    apply();
    const observer = new MutationObserver(apply);
    observer.observe(document.body, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ["src", "srcset"],
    });
    window.setTimeout(() => observer.disconnect(), 15000);
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", start, { once: true });
  } else {
    start();
  }
})();
