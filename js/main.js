/* ==========================================================================
   Site behavior: builds the lists from js/content.js, then wires up the
   journey constellation, navigation, theme toggle, contact dialog, and the
   Selah testimony video.

   You should not need to edit this file to update content.
   ========================================================================== */

(function () {
  "use strict";

  if (!window.SITE) {
    console.error("js/content.js did not load. Check it for a missing comma, quote, or bracket.");
  }

  const SITE = window.SITE || {};
  const links = SITE.links || {};
  const root = document.documentElement;
  const BASE = root.dataset.base || ""; // "../" on pages that live one folder down
  const $ = (selector, scope) => (scope || document).querySelector(selector);
  const $$ = (selector, scope) => Array.from((scope || document).querySelectorAll(selector));

  /* ---------- Helpers ---------- */

  // el("a", { class: "x", href: "#", text: "Label" }, [children or strings])
  function el(tag, attrs, children) {
    const node = document.createElement(tag);
    Object.entries(attrs || {}).forEach(([key, value]) => {
      if (value === null || value === undefined || value === false || value === "") return;
      if (key === "class") node.className = value;
      else if (key === "text") node.textContent = value;
      else node.setAttribute(key, value === true ? "" : value);
    });
    (children || []).forEach((child) => {
      if (child) node.appendChild(typeof child === "string" ? document.createTextNode(child) : child);
    });
    return node;
  }

  const isExternal = (href) => /^https?:\/\//i.test(href);
  const isDocument = (href) => /\.(pdf|xlsx?|pptx?|docx?)([?#].*)?$/i.test(href);
  const local = (href) => (/^(https?:|mailto:|#|\/)/i.test(href) ? href : BASE + href);
  const hasItems = (value) => Array.isArray(value) && value.length > 0;
  const pretty = (url) => url.replace(/^https?:\/\/(www\.)?/i, "").replace(/\/$/, "");

  // Outside links and documents open in a new tab; pages on this site do not.
  function anchor(href, label, className) {
    const a = el("a", { href: local(href), class: className, text: label });
    if (isExternal(href) || isDocument(href)) {
      a.target = "_blank";
      a.rel = "noopener noreferrer";
    }
    return a;
  }

  function show(part, visible) {
    $$('[data-part="' + part + '"]').forEach((node) => {
      node.hidden = !visible;
    });
  }

  /* ---------- Links (email, LinkedIn, GitHub, resume) ---------- */

  function applyLinks() {
    $$("[data-link]").forEach((node) => {
      const key = node.dataset.link;
      const value = links[key];
      if (!value) {
        node.hidden = true;
        return;
      }
      node.href = key === "email" ? "mailto:" + value : local(value);
      if (node.hasAttribute("data-link-text")) {
        node.textContent = key === "email" ? value : pretty(value);
      }
    });

    $$("[data-link-wrap]").forEach((node) => {
      node.hidden = !links[node.dataset.linkWrap];
    });
  }

  /* ---------- Selected work ---------- */

  function renderWork() {
    const target = $("#work-list");
    if (!target) return;

    (SITE.work || []).forEach((item) => {
      const primary = hasItems(item.links) ? item.links[0] : null;
      const article = el("article", { class: "work" });

      if (item.image) {
        const image = el("img", { src: local(item.image), width: 880, height: 496, decoding: "async" });
        image.alt = item.imageAlt || "";
        article.appendChild(
          primary ? el("a", { class: "work-media", href: local(primary.href) }, [image]) : el("div", { class: "work-media" }, [image])
        );
      }

      const body = el("div", {});
      body.appendChild(el("h3", {}, [primary ? el("a", { href: local(primary.href), text: item.title }) : item.title]));
      body.appendChild(el("p", { class: "meta", text: [item.kind, item.date, item.credit].filter(Boolean).join(" · ") }));
      paragraphs(item.summary).forEach((text) => body.appendChild(el("p", { class: "work-summary", text: text })));
      if (item.part) body.appendChild(el("p", { class: "work-part" }, [el("strong", { text: "My part: " }), item.part]));

      if (hasItems(item.figures)) {
        body.appendChild(
          el("dl", { class: "figures" }, item.figures.map((figure) =>
            el("div", {}, [el("dt", { text: figure.value }), el("dd", { text: figure.label })])
          ))
        );
        if (item.figuresNote) body.appendChild(el("p", { class: "figures-note", text: item.figuresNote }));
      }

      if (hasItems(item.links)) {
        const actions = el("p", { class: "actions" });
        item.links.forEach((link, index) => {
          const a = anchor(link.href, link.label, index === 0 ? "btn btn-secondary" : "text-link");
          if (link.download) {
            a.setAttribute("download", "");
            a.removeAttribute("target");
          }
          if (link.note) a.appendChild(el("span", { class: index === 0 ? "btn-note" : "link-note", text: "(" + link.note + ")" }));
          actions.appendChild(a);
        });
        body.appendChild(actions);
      }

      article.appendChild(body);
      target.appendChild(article);
    });

    const section = $("#work");
    if (section) section.hidden = !hasItems(SITE.work);
  }

  /* ---------- Shared ---------- */

  // Text fields may be one string or a list of paragraphs.
  const paragraphs = (value) =>
    (Array.isArray(value) ? value : [value]).filter((text) => typeof text === "string" && text.trim());

  /* ---------- Where I am today ---------- */

  function renderToday() {
    const today = SITE.today || {};
    const text = paragraphs(today.paragraphs);

    const target = $("#today-text");
    if (target) text.forEach((paragraph) => target.appendChild(el("p", { text: paragraph })));

    const written = $("#today-written");
    if (written) {
      written.textContent = today.written || "";
      written.hidden = !today.written;
    }

    const facts = $("#today-facts");
    if (facts) {
      (today.facts || []).forEach((fact) =>
        facts.appendChild(el("div", {}, [el("dt", { text: fact.value }), el("dd", { text: fact.label })]))
      );
      facts.hidden = !hasItems(today.facts);
    }

    const section = $("#about");
    if (section) section.hidden = text.length === 0;
  }

  /* ---------- Recent ventures ---------- */

  function renderVentures() {
    const target = $("#ventures-list");
    if (!target) return;

    const items = SITE.ventures || [];
    const limit = Number(SITE.venturesShown) > 0 ? Number(SITE.venturesShown) : items.length;
    const extra = [];

    items.forEach((item, index) => {
      const body = el("div", {}, [
        el("h3", { class: "row-title", text: item.title }),
        item.where && el("p", { class: "meta", text: item.where }),
      ]);
      if (item.image) {
        const image = el("img", { src: local(item.image), loading: "lazy", decoding: "async" });
        image.alt = item.imageAlt || "";
        if (item.imageFocus) image.style.objectPosition = item.imageFocus;
        body.appendChild(el("figure", { class: "row-photo" }, [image]));
      }
      paragraphs(item.text).forEach((paragraph) => body.appendChild(el("p", { class: "row-text", text: paragraph })));
      if (item.takeaway) {
        body.appendChild(
          el("div", { class: "takeaway" }, [
            el("p", { class: "takeaway-label", text: item.takeawayLabel || "What I took from it" }),
            el("p", { class: "takeaway-text", text: item.takeaway }),
          ])
        );
      }
      const itemLinks = (hasItems(item.links) ? item.links : [item.link]).filter((link) => link && link.href);
      if (itemLinks.length) body.appendChild(el("p", { class: "row-link" }, itemLinks.map((link) => anchor(link.href, link.label, "text-link"))));

      const article = el("article", { class: "xp" }, [el("p", { class: "meta xp-date", text: item.date }), body]);
      if (index >= limit) {
        article.hidden = true;
        extra.push(article);
      }
      target.appendChild(article);
    });

    const more = $("#ventures-more");
    if (more && extra.length) {
      more.parentElement.hidden = false;
      more.addEventListener("click", () => {
        extra.forEach((article) => (article.hidden = false));
        more.parentElement.hidden = true;
        const heading = $(".row-title", extra[0]);
        heading.setAttribute("tabindex", "-1");
        heading.focus();
      });
    }

    const section = $("#ventures");
    if (section) section.hidden = !hasItems(items);
  }

  /* ---------- Photos side by side (a landscape photo, then a portrait one) ---------- */

  function photoPair(photos) {
    return el(
      "div",
      { class: "photo-pair" },
      photos.slice(0, 2).map((photo) => {
        const image = el("img", { src: local(photo.src), width: photo.width, height: photo.height, loading: "lazy", decoding: "async" });
        image.alt = photo.alt || "";
        if (photo.focus) image.style.objectPosition = photo.focus;
        return el("figure", {}, [image, photo.caption && el("figcaption", { text: photo.caption })]);
      })
    );
  }

  /* ---------- Experience & service ---------- */

  function renderExperience() {
    const target = $("#experience-list");
    if (!target) return;

    const groups = (SITE.experience || []).filter((group) => group && hasItems(group.items));
    groups.forEach((group) => {
      const list = el("div", { class: "rows" });
      group.items.forEach((item) => {
        list.appendChild(
          el("article", { class: "xp" }, [
            el("p", { class: "meta xp-date", text: item.date }),
            el("div", {}, [
              el("h4", { class: "row-title", text: item.role }),
              el("p", { class: "meta", text: [item.org, item.location].filter(Boolean).join(" · ") }),
              item.text && el("p", { class: "row-text", text: item.text }),
              item.reflection && el("p", { class: "row-reflection", text: item.reflection }),
              hasItems(item.photos) && photoPair(item.photos),
            ]),
          ])
        );
      });
      target.appendChild(
        el("div", { class: "xp-group" }, [
          el("h3", { class: "group-title", text: group.group }),
          list,
          group.note && el("p", { class: "meta group-note", text: group.note }),
        ])
      );
    });

    const section = $("#experience");
    if (section) section.hidden = groups.length === 0;
  }

  /* ---------- Education ---------- */

  function renderEducation() {
    const target = $("#education-list");
    if (!target) return;

    (SITE.education || []).forEach((school) => {
      const summary = [school.line, school.detail].filter(Boolean).join(". ");

      if (school.collapsed) {
        target.appendChild(
          el("details", { class: "edu-more" }, [
            el("summary", {}, [
              el("span", { class: "row-title", text: school.school }),
              el("span", { class: "meta", text: school.date }),
            ]),
            el("p", { class: "meta", text: summary }),
          ])
        );
        return;
      }

      const block = el("div", {}, [
        el("div", { class: "edu-head" }, [
          el("p", { class: "row-title", text: school.school }),
          el("p", { class: "meta", text: school.date }),
        ]),
        el("p", { class: "meta", text: summary }),
      ]);
      const courses = school.courses || {};
      if (hasItems(courses.list)) {
        block.appendChild(el("p", { class: "label courses-label", text: courses.term ? courses.term + " coursework" : "Coursework" }));
        block.appendChild(el("ul", { class: "plain-list" }, courses.list.map((course) => el("li", { text: course }))));
      }
      target.appendChild(block);
    });

    show("education", hasItems(SITE.education));
  }

  /* ---------- My journey: three constellations ---------- */

  const SVG_NS = "http://www.w3.org/2000/svg";

  function svg(tag, attrs, children) {
    const node = document.createElementNS(SVG_NS, tag);
    Object.entries(attrs || {}).forEach(([key, value]) => node.setAttribute(key, value));
    (children || []).forEach((child) => child && node.appendChild(child));
    return node;
  }

  // The same "random" numbers on every visit, so the sky never changes.
  function seeded(seed) {
    let state = seed;
    return () => {
      state = (state * 16807) % 2147483647;
      return (state - 1) / 2147483646;
    };
  }

  function renderSky() {
    const sky = $("#journey-sky");
    if (!sky) return;
    const rand = seeded(11);
    const field = svg("svg", { viewBox: "0 0 1600 1000", preserveAspectRatio: "xMidYMid slice", focusable: "false" });
    for (let i = 0; i < 170; i++) {
      const r = rand() < 0.08 ? 1.5 + rand() * 0.8 : 0.5 + rand() * 0.8;
      field.appendChild(
        svg("circle", {
          cx: (rand() * 1600).toFixed(1),
          cy: (rand() * 1000).toFixed(1),
          r: r.toFixed(2),
          opacity: (0.15 + rand() * 0.45).toFixed(2),
        })
      );
    }
    sky.appendChild(field);
  }

  // Where each star sits in the sky, in sky units (the whole sky is about 1600 × 1000).
  // One entry per moment, in the same order as js/content.js: [x, y, size].
  // The moment marked `center: true` always sits on the bright central star.
  // `branches` join two moments that belong together beyond their order in time.
  const SKY = {
    center: { x: 800, y: 400 },
    meeting: { x: 712, y: 560 },
    paths: {
      academics: {
        name: { x: 222, y: 118 },
        stars: [[170, 400, 1], [250, 300, 1.15], [170, 208, 0.85], [390, 250, 1], [520, 330, 1.1], [610, 420, 1.25], [560, 190, 0.9], [450, 118, 0.8]],
        branches: [[1, 3]],
      },
      career: {
        name: { x: 1392, y: 108 },
        stars: [[1440, 440, 1], [1400, 320, 0.95], [1452, 190, 1.1], [1300, 232, 1], [1250, 372, 0.9], [1110, 440, 1.05], [1150, 300, 1.15], [1060, 200, 0.95], [990, 322, 1.25]],
        branches: [[1, 3], [6, 8]],
      },
      faith: {
        name: { x: 440, y: 930 },
        stars: [[520, 860, 1.1], [600, 790, 0.85], [560, 690, 1], [690, 760, 0.9], [760, 680, 1.05], [900, 740, 1.1], [1000, 680, 0.95], [960, 590, 1], [860, 560, 1.3], [800, 400, 1], [705, 318, 0.9]],
        branches: [[2, 4], [6, 8]],
      },
    },
  };

  function renderJourney() {
    renderSky();

    const mount = $("#constellation");
    const journey = SITE.journey || {};
    const paths = (journey.paths || []).filter((path) => path && path.id && hasItems(path.milestones));
    const section = $("#journey");
    if (section) section.hidden = paths.length === 0;
    if (!mount || !paths.length) return;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const wide = window.matchMedia("(min-width: 960px)");
    const state = { level: 1, id: null, index: -1, focus: 0, cam: null, home: null, anim: 0, q: 0, hot: null };
    const centerPath = paths.find((path) => path.milestones.some((m) => m.center));
    const centerIndex = centerPath ? centerPath.milestones.findIndex((m) => m.center) : -1;
    const tone = getComputedStyle(section || root);
    const color = (id) => (tone.getPropertyValue("--c-" + id) || "").trim() || { faith: "#c5a46d", career: "#7895b5" }[id] || "#eae8e2";

    /* -- The parts of the map -- */

    const status = el("p", { class: "sr-only", "aria-live": "polite" });
    const hint = el("p", { class: "sr-only", id: "c-hint", text: "Use the arrow keys to move between moments, Enter to open one, and Escape to zoom out." });
    const crumbs = el("nav", { class: "c-crumbs", "aria-label": "Where you are on the map" });
    const zoomOut = el("button", { class: "text-btn c-zoom-out", type: "button" }, [el("span", { class: "c-zoom-icon", "aria-hidden": "true" }), "Zoom out"]);
    const bar = el("div", { class: "c-bar" }, [crumbs, zoomOut]);

    const sky = svg("svg", { class: "c-sky", focusable: "false", "aria-hidden": "true", preserveAspectRatio: "xMidYMid meet" });
    const overlay = el("div", { class: "c-overlay" });
    const view = el("div", { class: "c-view" }, [sky, overlay]);

    const panelBody = el("div", { class: "c-panel-body" });
    const previous = el("button", { class: "text-btn", type: "button" }, [el("span", { "aria-hidden": "true", text: "← " }), "Previous"]);
    const next = el("button", { class: "text-btn", type: "button" }, ["Next", el("span", { "aria-hidden": "true", text: " →" })]);
    const panel = el("section", { class: "c-panel", "aria-labelledby": "c-panel-title", hidden: true }, [panelBody, el("div", { class: "c-steps" }, [previous, next])]);
    const stage = el("div", { class: "c-stage", "data-level": "1" }, [view, panel]);

    const legend = el("div", { class: "c-legend", role: "group", "aria-label": "Choose a path" });
    paths.forEach((path) => {
      const button = el("button", { class: "c-pick", type: "button", "data-path": path.id, "aria-pressed": "false" }, [
        el("span", { class: "c-pick-name", text: path.name }),
        path.blurb && el("span", { class: "c-pick-blurb", text: path.blurb }),
      ]);
      button.addEventListener("click", () => {
        if (state.id === path.id && state.level === 2) return;
        if (state.id === path.id) go(2, path.id, -1, { focus: "star" });
        else go(2, path.id, -1, { focus: "star", reveal: true });
      });
      ["pointerenter", "focus"].forEach((type) => button.addEventListener(type, () => light(path.id)));
      ["pointerleave", "blur"].forEach((type) => button.addEventListener(type, () => light(null)));
      legend.appendChild(button);
    });

    const caption = el("p", { class: "c-caption" }, [
      centerPath &&
        el("button", { class: "text-btn c-center-btn", type: "button" }, [
          el("span", { class: "c-center-mark", "aria-hidden": "true" }),
          "At the center: " + centerPath.milestones[centerIndex].title,
        ]),
      journey.meeting && el("span", { class: "c-meeting", text: journey.meeting }),
    ]);
    const centerButton = $(".c-center-btn", caption);
    if (centerButton) centerButton.addEventListener("click", () => go(3, centerPath.id, centerIndex, { focus: "star", reveal: true }));

    mount.append(bar, stage, legend, caption, hint, status);

    /* -- Where everything sits -- */

    let model = [];
    let christ = null;
    let meeting = null;
    let items = [];

    function computeModel() {
      const C = SKY.center;
      const mapX = (x) => C.x + (x - C.x) * state.q;
      const bounds = (points) => {
        const xs = points.map((p) => p.x);
        const ys = points.map((p) => p.y);
        const x = Math.min(...xs);
        const y = Math.min(...ys);
        return { x, y, w: Math.max(...xs) - x, h: Math.max(...ys) - y };
      };
      christ = { x: C.x, y: C.y };
      meeting = { x: mapX(SKY.meeting.x), y: SKY.meeting.y };

      model = paths.map((path, p) => {
        const layout = SKY.paths[path.id] || { stars: [], branches: [] };
        const angle = (p / paths.length) * Math.PI * 2;
        const stars = path.milestones.map((moment, i) => {
          let spot = layout.stars[i];
          if (moment.center) spot = [C.x, C.y, 1];
          if (!spot) {
            // A moment added in js/content.js without a place in SKY: keep it near its path.
            const last = layout.stars[layout.stars.length - 1] || [C.x + Math.cos(angle) * 420, C.y + Math.sin(angle) * 300, 1];
            const k = i - layout.stars.length + 1;
            spot = [last[0] + (last[0] < C.x ? -1 : 1) * 58 * k, last[1] + (k % 2 ? 46 : -46), 0.9];
          }
          return { x: mapX(spot[0]), y: spot[1], k: spot[2] || 1, moment, index: i, center: Boolean(moment.center), future: Boolean(moment.future) };
        });
        const edges = [];
        for (let i = 0; i < stars.length - 1; i++) edges.push({ a: stars[i], b: stars[i + 1], ahead: stars[i + 1].future });
        (layout.branches || []).forEach(([a, b]) => {
          if (stars[a] && stars[b]) edges.push({ a: stars[a], b: stars[b], branch: true, ahead: stars[a].future || stars[b].future });
        });
        // Paths that do not run through the center reach back to it from their latest moment.
        const present = stars.filter((s) => !s.future);
        const tether = stars.some((s) => s.center) || !present.length ? null : { a: present[present.length - 1], b: christ };
        const name = layout.name ? { x: mapX(layout.name.x), y: layout.name.y } : null;
        const box = bounds(stars);
        return { path, id: path.id, stars, edges, tether, name, box, color: color(path.id) };
      });
    }

    /* -- Drawing the sky -- */

    function gradient(id, stops) {
      return svg("radialGradient", { id }, stops.map(([offset, stopColor, opacity]) => svg("stop", { offset, "stop-color": stopColor, "stop-opacity": opacity })));
    }

    let far = null;
    let haze = null;

    function buildSky() {
      sky.textContent = "";
      const defs = svg("defs", {}, [
        gradient("cj-christ", [[0, "#fff6e2", 0.95], [0.12, "#f4dfb2", 0.55], [0.45, color("faith"), 0.16], [1, color("faith"), 0]]),
        gradient("cj-meet", [[0, "#ffffff", 0.7], [0.4, "#eae8e2", 0.18], [1, "#eae8e2", 0]]),
        svg("linearGradient", { id: "cj-flare-v", x1: 0, y1: 0, x2: 0, y2: 1 }, [
          svg("stop", { offset: 0, "stop-color": "#fff6e2", "stop-opacity": 0 }),
          svg("stop", { offset: 0.5, "stop-color": "#fff6e2", "stop-opacity": 0.85 }),
          svg("stop", { offset: 1, "stop-color": "#fff6e2", "stop-opacity": 0 }),
        ]),
        svg("linearGradient", { id: "cj-flare-h", x1: 0, y1: 0, x2: 1, y2: 0 }, [
          svg("stop", { offset: 0, "stop-color": "#fff6e2", "stop-opacity": 0 }),
          svg("stop", { offset: 0.5, "stop-color": "#fff6e2", "stop-opacity": 0.75 }),
          svg("stop", { offset: 1, "stop-color": "#fff6e2", "stop-opacity": 0 }),
        ]),
      ]);
      model.forEach((m) => {
        defs.appendChild(gradient("cj-glow-" + m.id, [[0, m.color, 0.55], [0.35, m.color, 0.18], [1, m.color, 0]]));
        defs.appendChild(gradient("cj-haze-" + m.id, [[0, m.color, 0.07], [0.6, m.color, 0.025], [1, m.color, 0]]));
      });
      sky.appendChild(defs);

      // Faint stars far behind everything; they drift more slowly than the map.
      const rand = seeded(7);
      far = svg("g", { class: "c-far" });
      for (let i = 0; i < 260; i++) {
        far.appendChild(
          svg("circle", {
            cx: (-700 + rand() * 3000).toFixed(1),
            cy: (-450 + rand() * 1900).toFixed(1),
            r: (rand() < 0.1 ? 1.4 + rand() * 0.6 : 0.5 + rand() * 0.7).toFixed(2),
            opacity: (0.12 + rand() * 0.4).toFixed(2),
            class: i % 7 === 0 ? "tw" : null,
            style: i % 7 === 0 ? "animation-delay:" + (-rand() * 9).toFixed(1) + "s" : null,
          })
        );
      }
      sky.appendChild(far);

      haze = svg("g", { class: "c-haze" });
      model.forEach((m) => {
        haze.appendChild(svg("ellipse", { cx: m.box.x + m.box.w / 2, cy: m.box.y + m.box.h / 2, rx: m.box.w * 0.75 + 120, ry: m.box.h * 0.75 + 110, fill: "url(#cj-haze-" + m.id + ")" }));
      });
      sky.appendChild(haze);

      model.forEach((m, p) => {
        const group = svg("g", { class: "c-const", "data-path": m.id, style: "--c:" + m.color });

        // Smaller stars that come forward as the camera moves in.
        const extra = svg("g", { class: "c-sec" });
        const r2 = seeded(101 + p * 53);
        const box = m.box;
        let placed = 0;
        for (let tries = 0; tries < 240 && placed < 22; tries++) {
          const x = box.x - 70 + r2() * (box.w + 140);
          const y = box.y - 60 + r2() * (box.h + 120);
          const near = m.stars.reduce((best, s) => Math.min(best, Math.hypot(s.x - x, s.y - y)), Infinity);
          if (near < 34 || near > 170 || Math.hypot(christ.x - x, christ.y - y) < 60) continue;
          const star = svg("g", { class: "c-dim" + (placed % 4 === 0 ? " tw" : ""), transform: "translate(" + x.toFixed(1) + " " + y.toFixed(1) + ")", style: placed % 4 === 0 ? "animation-delay:" + (-r2() * 7).toFixed(1) + "s" : null }, [
            svg("circle", { class: "c-st-s", r: (0.7 + r2() * 0.8).toFixed(2) }),
          ]);
          extra.appendChild(star);
          if (placed % 5 === 0) {
            const host = m.stars.reduce((best, s) => (Math.hypot(s.x - x, s.y - y) < Math.hypot(best.x - x, best.y - y) ? s : best), m.stars[0]);
            extra.insertBefore(svg("line", { class: "c-spur", x1: x.toFixed(1), y1: y.toFixed(1), x2: host.x.toFixed(1), y2: host.y.toFixed(1) }), extra.firstChild);
          }
          placed++;
        }
        group.appendChild(extra);

        const lines = svg("g", { class: "c-lines" });
        m.edges.forEach((edge) => {
          lines.appendChild(svg("line", {
            class: "c-edge" + (edge.branch ? " is-branch" : "") + (edge.ahead ? " is-ahead" : ""),
            x1: edge.a.x.toFixed(1), y1: edge.a.y.toFixed(1), x2: edge.b.x.toFixed(1), y2: edge.b.y.toFixed(1),
          }));
        });
        if (m.tether) {
          lines.appendChild(svg("line", { class: "c-tether", x1: m.tether.a.x.toFixed(1), y1: m.tether.a.y.toFixed(1), x2: m.tether.b.x.toFixed(1), y2: m.tether.b.y.toFixed(1) }));
        }
        group.appendChild(lines);

        group.appendChild(svg("polyline", { class: "c-hit", points: m.stars.map((s) => s.x.toFixed(1) + "," + s.y.toFixed(1)).join(" ") }));

        m.stars.forEach((s) => {
          if (s.center) return; // drawn as the central star
          s.node = svg("g", { class: "c-st" + (s.future ? " is-future" : ""), transform: "translate(" + s.x.toFixed(1) + " " + s.y.toFixed(1) + ")" }, [
            svg("g", { class: "c-st-s", style: "--k:" + s.k }, [
              svg("circle", { class: "c-st-glow", r: 11, fill: "url(#cj-glow-" + m.id + ")" }),
              svg("circle", { class: "c-st-ring", r: 7.5 }),
              svg("circle", { class: "c-st-core", r: 2.7 }),
            ]),
          ]);
          group.appendChild(s.node);
        });

        group.addEventListener("pointerenter", () => state.level === 1 && light(m.id));
        group.addEventListener("pointerleave", () => state.level === 1 && light(null));
        group.addEventListener("click", () => state.level === 1 && go(2, m.id, -1, { reveal: true }));
        sky.appendChild(group);
      });

      sky.appendChild(
        svg("g", { class: "c-meet", transform: "translate(" + meeting.x.toFixed(1) + " " + meeting.y + ")" }, [
          svg("g", { class: "c-st-s" }, [svg("circle", { r: 16, fill: "url(#cj-meet)" }), svg("circle", { class: "c-meet-core", r: 2.2 })]),
        ])
      );

      const center = svg("g", { class: "c-christ", transform: "translate(" + christ.x + " " + christ.y + ")" }, [
        svg("g", { class: "c-st-s" }, [
          svg("circle", { class: "c-christ-glow", r: 64, fill: "url(#cj-christ)" }),
          svg("rect", { class: "c-flare", x: -1.1, y: -58, width: 2.2, height: 116, fill: "url(#cj-flare-v)" }),
          svg("rect", { class: "c-flare", x: -34, y: -1, width: 68, height: 2, fill: "url(#cj-flare-h)", transform: "translate(0 -9)" }),
          svg("circle", { class: "c-st-ring", r: 11 }),
          svg("circle", { class: "c-christ-core", r: 5.2 }),
        ]),
      ]);
      center.addEventListener("click", () => state.level === 1 && centerPath && go(3, centerPath.id, centerIndex, { reveal: true }));
      sky.appendChild(center);
      const centerStar = centerPath ? model.find((m) => m.id === centerPath.id).stars[centerIndex] : null;
      if (centerStar) centerStar.node = center;
    }

    /* -- Buttons and labels laid over the sky -- */

    function tagFor(when, title) {
      return el("span", { class: "c-tag", "aria-hidden": "true" }, [when && el("span", { class: "c-when", text: when }), el("span", { class: "c-name", text: title })]);
    }

    function buildOverlay() {
      overlay.textContent = "";
      items = [];

      model.forEach((m) => {
        if (m.name) {
          const node = el("button", { class: "c-region", type: "button", tabindex: "-1", "aria-hidden": "true", "data-path": m.id, style: "--c:" + m.color }, [
            el("span", { class: "c-region-name", text: m.path.name }),
          ]);
          node.addEventListener("click", () => go(2, m.id, -1, { reveal: true }));
          node.addEventListener("pointerenter", () => light(m.id));
          node.addEventListener("pointerleave", () => light(null));
          overlay.appendChild(node);
          items.push({ node, x: m.name.x, y: m.name.y, kind: "region" });
        }

        m.stars.forEach((s) => {
          const n = m.stars.length;
          const tag = tagFor(s.moment.when, s.moment.title);
          const node = el("button", {
            class: "c-star-btn" + (s.center ? " is-center" : "") + (s.future ? " is-future" : ""),
            type: "button",
            tabindex: "-1",
            "data-path": m.id,
            style: "--c:" + m.color,
            "aria-label": s.moment.title + ", " + s.moment.when + (s.future ? ", still ahead" : "") + ", " + (s.index + 1) + " of " + n,
            "aria-describedby": "c-hint",
          }, [tag]);
          node.addEventListener("click", () => {
            if (state.level === 3 && state.index === s.index && state.id === m.id) return;
            go(3, m.id, s.index, {});
          });
          node.addEventListener("keydown", (event) => onStarKey(event, m, s.index));
          ["pointerenter", "focus"].forEach((type) => node.addEventListener(type, () => heat(s, true)));
          ["pointerleave", "blur"].forEach((type) => node.addEventListener(type, () => heat(s, false)));
          s.button = node;
          s.tag = tag;
          overlay.appendChild(node);
          items.push({ node, tag, x: s.x, y: s.y, kind: "star", path: m.id, star: s });
        });
      });

      if (centerPath) {
        const tag = tagFor("", centerPath.milestones[centerIndex].title);
        const node = el("button", { class: "c-note is-christ", type: "button", tabindex: "-1", "aria-hidden": "true" }, [tag]);
        node.addEventListener("click", () => go(3, centerPath.id, centerIndex, { reveal: true }));
        overlay.appendChild(node);
        items.push({ node, tag, x: christ.x, y: christ.y, kind: "note", r: 16 });
      }
      if (journey.meetingLabel) {
        const tag = tagFor("", journey.meetingLabel);
        const node = el("span", { class: "c-note is-meeting", "aria-hidden": "true" }, [tag]);
        overlay.appendChild(node);
        items.push({ node, tag, x: meeting.x, y: meeting.y, kind: "note", r: 8 });
      }
    }

    function heat(star, on) {
      if (star.node) star.node.classList.toggle("is-hot", on);
    }

    function light(id) {
      if (state.level !== 1) id = null;
      stage.classList.toggle("is-hovering", Boolean(id));
      $$(".c-const", sky).forEach((group) => group.classList.toggle("is-lit", group.dataset.path === id));
      $$(".c-region", overlay).forEach((node) => node.classList.toggle("is-lit", node.dataset.path === id));
    }

    /* -- The camera -- */

    const clamp = (value, low, high) => Math.max(low, Math.min(high, value));
    const size = () => ({ W: view.clientWidth || 1, H: view.clientHeight || 1 });

    function fit(box, area) {
      const s = Math.min(area.w / Math.max(box.w, 1), area.h / Math.max(box.h, 1));
      return { x: box.x + box.w / 2, y: box.y + box.h / 2, s, fx: area.x + area.w / 2, fy: area.y + area.h / 2 };
    }

    function inset(area, x, top, bottom) {
      return { x: area.x + x, y: area.y + top, w: Math.max(area.w - 2 * x, 40), h: Math.max(area.h - top - (bottom === undefined ? top : bottom), 40) };
    }

    function union(boxes) {
      const x = Math.min(...boxes.map((b) => b.x));
      const y = Math.min(...boxes.map((b) => b.y));
      return { x, y, w: Math.max(...boxes.map((b) => b.x + b.w)) - x, h: Math.max(...boxes.map((b) => b.y + b.h)) - y };
    }

    function camFor(level, id, index) {
      const { W, H } = size();
      const small = W < 600;
      const full = { x: 0, y: 0, w: W, h: H };
      if (level === 1 || !id) {
        const boxes = model.map((m) => m.box).concat(model.filter((m) => m.name).map((m) => ({ x: m.name.x, y: m.name.y, w: 0, h: 0 })));
        return fit(union(boxes.concat([{ x: christ.x, y: christ.y, w: 0, h: 0 }])), inset(full, small ? 34 : 96, small ? 26 : 50));
      }
      const m = model.find((item) => item.id === id);
      const zoomed = fit(m.box, inset(full, small ? 44 : 130, small ? 34 : 46, small ? 40 : 42));
      zoomed.s = Math.min(zoomed.s, 2.2);
      if (level === 2) return zoomed;

      const area = wide.matches ? { x: 0, y: 0, w: W * 0.6, h: H } : full;
      const base = fit(m.box, inset(area, small ? 40 : 90, 44)).s;
      const star = m.stars[index];
      const near = [m.stars[index - 1], star, m.stars[index + 1]].filter(Boolean);
      const nearBox = union(near.map((s) => ({ x: s.x - 40, y: s.y - 34, w: 80, h: 68 })));
      const s = clamp(Math.min(fit(nearBox, inset(area, small ? 40 : 80, 56)).s, base * 1.7), base * 1.18, 2.8);
      const cx = near.reduce((sum, p) => sum + p.x, 0) / near.length;
      const cy = near.reduce((sum, p) => sum + p.y, 0) / near.length;
      return { x: star.x * 0.7 + cx * 0.3, y: star.y * 0.7 + cy * 0.3, s, fx: area.x + area.w / 2, fy: area.y + area.h / 2 };
    }

    function project(cam, x, y) {
      return { x: (x - cam.x) * cam.s + cam.fx, y: (y - cam.y) * cam.s + cam.fy };
    }

    // Distant layers move and grow more slowly than the map itself.
    function depth(cam, p) {
      const home = state.home || cam;
      const k = Math.pow(cam.s / home.s, p - 1);
      const tx = cam.x - k * (home.x + p * (cam.x - home.x));
      const ty = cam.y - k * (home.y + p * (cam.y - home.y));
      return "matrix(" + [k, 0, 0, k, tx, ty].map((n) => n.toFixed(4)).join(" ") + ")";
    }

    function apply(cam) {
      state.cam = cam;
      const { W, H } = size();
      const vx = cam.x - cam.fx / cam.s;
      const vy = cam.y - cam.fy / cam.s;
      sky.setAttribute("viewBox", [vx, vy, W / cam.s, H / cam.s].map((n) => n.toFixed(2)).join(" "));
      sky.style.setProperty("--ss", Math.pow(cam.s, -0.55).toFixed(4));
      if (far) far.setAttribute("transform", depth(cam, 0.25));
      if (haze) haze.setAttribute("transform", depth(cam, 0.6));
      items.forEach((item) => {
        const x = (item.x - vx) * cam.s;
        const y = (item.y - vy) * cam.s;
        item.node.style.transform = "translate3d(" + x.toFixed(1) + "px," + y.toFixed(1) + "px,0)";
      });
    }

    const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
    const mix = (a, b, t) => a + (b - a) * t;

    function fly(target, ms) {
      cancelAnimationFrame(state.anim);
      state.anim = 0;
      const from = state.cam;
      if (!from || ms <= 0 || reduceMotion.matches) {
        apply(target);
        stage.classList.remove("is-moving");
        return;
      }
      const start = performance.now();
      stage.classList.add("is-moving");
      const step = (now) => {
        const t = Math.min(1, (now - start) / ms);
        const e = ease(t);
        apply({
          x: mix(from.x, target.x, e),
          y: mix(from.y, target.y, e),
          s: Math.exp(mix(Math.log(from.s), Math.log(target.s), e)),
          fx: mix(from.fx, target.fx, e),
          fy: mix(from.fy, target.fy, e),
        });
        if (t < 1) state.anim = requestAnimationFrame(step);
        else {
          state.anim = 0;
          stage.classList.remove("is-moving");
        }
      };
      state.anim = requestAnimationFrame(step);
    }

    /* -- Labels: each tries a few spots around its star and takes the first clear one -- */

    function hitsRect(a, b, r) {
      let t0 = 0;
      let t1 = 1;
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const edges = [[-dx, a.x - r.x], [dx, r.x + r.w - a.x], [-dy, a.y - r.y], [dy, r.y + r.h - a.y]];
      for (const [p, q] of edges) {
        if (p === 0) {
          if (q < 0) return false;
        } else {
          const t = q / p;
          if (p < 0) t0 = Math.max(t0, t);
          else t1 = Math.min(t1, t);
          if (t0 > t1) return false;
        }
      }
      return true;
    }

    const overlaps = (a, b, pad) => a.x < b.x + b.w + pad && b.x < a.x + a.w + pad && a.y < b.y + b.h + pad && b.y < a.y + a.h + pad;

    function placeLabels(cam) {
      const { W, H } = size();
      const level = state.level;
      const bounds = level === 3 && wide.matches ? { x: 6, y: 6, w: W * 0.6 - 18, h: H - 12 } : { x: 6, y: 6, w: W - 12, h: H - 12 };
      const active = model.find((m) => m.id === state.id);

      const dots = [];
      const segs = [];
      const shown = (m) => level === 1 || m === active;
      model.forEach((m) => {
        if (!shown(m)) return;
        m.stars.forEach((s) => dots.push({ star: s, p: project(cam, s.x, s.y), r: s.center ? 18 : 7 }));
        m.edges.forEach((e) => segs.push([project(cam, e.a.x, e.a.y), project(cam, e.b.x, e.b.y)]));
        if (m.tether) segs.push([project(cam, m.tether.a.x, m.tether.a.y), project(cam, m.tether.b.x, m.tether.b.y)]);
      });
      if (level === 1) dots.push({ p: project(cam, meeting.x, meeting.y), r: 7 });

      const taken = [];
      // Region names sit where they are drawn; everything else works around them.
      items.forEach((item) => {
        if (item.kind !== "region") return;
        const p = project(cam, item.x, item.y);
        const w = item.node.firstChild.offsetWidth;
        const h = item.node.firstChild.offsetHeight;
        if (level === 1) taken.push({ x: p.x - w / 2, y: p.y - h / 2, w, h });
      });

      const queue = items.filter((item) => item.tag && (level === 1 ? item.kind === "note" : item.kind === "star" && item.path === state.id));
      queue.sort((a, b) => {
        const rank = (item) => (item.star && item.star.index === state.index ? 0 : item.star && item.star.center ? 1 : 2);
        return rank(a) - rank(b);
      });

      items.forEach((item) => {
        if (item.tag && !queue.includes(item)) item.node.classList.add("is-tagless");
      });

      queue.forEach((item) => {
        const p = project(cam, item.x, item.y);
        const w = item.tag.offsetWidth;
        const h = item.tag.offsetHeight;
        const g = (item.r || 9) + 6;
        const d = g * 0.72;
        const spots = [
          ["right", g, -h / 2, 0],
          ["left", -g - w, -h / 2, 0],
          ["below", -w / 2, g - 2, 0.4],
          ["above", -w / 2, -g - h + 2, 0.4],
          ["below right", d, d - 4, 0.8],
          ["above right", d, -d - h + 4, 0.8],
          ["below left", -d - w, d - 4, 0.8],
          ["above left", -d - w, -d - h + 4, 0.8],
        ];
        let best = null;
        spots.forEach(([side, dx, dy, cost]) => {
          const box = { x: p.x + dx, y: p.y + dy, w, h };
          if (box.x < bounds.x || box.y < bounds.y || box.x + box.w > bounds.x + bounds.w || box.y + box.h > bounds.y + bounds.h) return;
          if (taken.some((other) => overlaps(box, other, 4))) return;
          if (dots.some((dot) => dot.star !== item.star && overlaps(box, { x: dot.p.x - dot.r, y: dot.p.y - dot.r, w: dot.r * 2, h: dot.r * 2 }, 2))) return;
          const score = cost + segs.filter(([a, b]) => hitsRect(a, b, { x: box.x + 2, y: box.y + 2, w: box.w - 4, h: box.h - 4 })).length * 2.5;
          if (!best || score < best.score) best = { side, dx, dy, box, score };
        });
        const forced = item.star && item.star.index === state.index;
        if (!best && forced) best = { side: "right", dx: g, dy: -h / 2, box: { x: p.x + g, y: p.y - h / 2, w, h } };
        item.node.classList.toggle("is-tagless", !best);
        if (!best) return;
        taken.push(best.box);
        item.tag.style.transform = "translate(" + best.dx.toFixed(1) + "px," + best.dy.toFixed(1) + "px)";
        item.tag.dataset.side = best.side;
      });
    }

    /* -- Moving between the three levels -- */

    function fillPanel(m, index) {
      const moment = m.path.milestones[index];
      panelBody.textContent = "";
      panel.style.setProperty("--c", m.color);
      panelBody.appendChild(el("p", { class: "c-detail-when", text: moment.future ? moment.when + " · Still ahead" : moment.when }));
      panelBody.appendChild(el("h4", { class: "c-detail-title", id: "c-panel-title", text: moment.title }));
      paragraphs(moment.text).forEach((text) => panelBody.appendChild(el("p", { class: "c-detail-text", text })));
      if (moment.image) {
        const image = el("img", { class: "c-detail-image", src: local(moment.image), decoding: "async" });
        image.alt = moment.imageAlt || "";
        panelBody.appendChild(image);
      }
      if (moment.verse && moment.verse.text) {
        panelBody.appendChild(
          el("figure", { class: "verse c-detail-verse" }, [
            el("blockquote", {}, [el("p", { text: "“" + moment.verse.text + "”" })]),
            moment.verse.ref && el("figcaption", { text: moment.verse.ref }),
          ])
        );
      }
      const momentLinks = (hasItems(moment.links) ? moment.links : [moment.link]).filter((link) => link && link.href);
      if (momentLinks.length) {
        panelBody.appendChild(
          el("p", { class: "c-detail-link" }, momentLinks.map((link) => {
            const a = anchor(link.href, link.label, "text-link");
            if (link.video) a.dataset.videoOpen = link.video;
            return a;
          }))
        );
      }
      const before = m.path.milestones[index - 1];
      const after = m.path.milestones[index + 1];
      previous.disabled = !before;
      next.disabled = !after;
      previous.setAttribute("aria-label", before ? "Previous: " + before.title : "Previous");
      next.setAttribute("aria-label", after ? "Next: " + after.title : "Next");
    }

    function renderCrumbs() {
      crumbs.textContent = "";
      const m = model.find((item) => item.id === state.id);
      const crumb = (label, onClick) => {
        const button = el("button", { class: "text-btn c-crumb", type: "button", text: label });
        button.addEventListener("click", onClick);
        return button;
      };
      const here = (label) => el("span", { class: "c-crumb-here", "aria-current": "location", text: label });
      const sep = () => el("span", { class: "c-sep", "aria-hidden": "true", text: "/" });
      if (state.level === 1) {
        crumbs.appendChild(here("All three paths"));
        return;
      }
      crumbs.appendChild(crumb("All three paths", () => go(1, null, -1, { focus: "pick" })));
      crumbs.appendChild(sep());
      if (state.level === 2) {
        crumbs.appendChild(here(m.path.name));
        return;
      }
      crumbs.appendChild(crumb(m.path.name, () => go(2, m.id, -1, { focus: "star" })));
      crumbs.appendChild(sep());
      crumbs.appendChild(here(m.path.milestones[state.index].title));
    }

    function sync() {
      const level = state.level;
      stage.dataset.level = String(level);
      stage.dataset.path = state.id || "";
      $$(".c-const", sky).forEach((group) => group.classList.toggle("is-active", level > 1 && group.dataset.path === state.id));
      model.forEach((m) => {
        const on = level > 1 && m.id === state.id;
        m.stars.forEach((s) => {
          if (!s.button) return;
          s.button.classList.toggle("is-on", on);
          s.button.tabIndex = on && s.index === state.focus ? 0 : -1;
          const selected = on && level === 3 && s.index === state.index;
          s.button.classList.toggle("is-selected", selected);
          if (selected) s.button.setAttribute("aria-current", "true");
          else s.button.removeAttribute("aria-current");
          if (s.node) s.node.classList.toggle("is-selected", selected);
        });
      });
      $$(".c-pick", legend).forEach((button) => button.setAttribute("aria-pressed", String(level > 1 && button.dataset.path === state.id)));
      zoomOut.hidden = level === 1;
      overlay.setAttribute("role", level > 1 ? "group" : "presentation");
      const m = model.find((item) => item.id === state.id);
      if (level > 1) overlay.setAttribute("aria-label", m.path.name + " constellation");
      else overlay.removeAttribute("aria-label");
      renderCrumbs();
      if (level === 3) {
        fillPanel(m, state.index);
        panel.hidden = false;
      } else {
        panel.hidden = true;
      }
    }

    function reveal() {
      const header = $(".site-header");
      const top = header ? header.getBoundingClientRect().bottom : 0;
      const head = bar.getBoundingClientRect();
      const box = view.getBoundingClientRect();
      if (head.top >= top + 4 && box.bottom <= window.innerHeight - 4) return;
      window.scrollTo({ top: window.scrollY + head.top - top - 12, behavior: reduceMotion.matches ? "instant" : "smooth" });
    }

    function go(level, id, index, options) {
      const opts = options || {};
      const before = { level: state.level, id: state.id, index: state.index };
      if (level > 1 && !model.some((m) => m.id === id)) return;
      state.level = level;
      state.id = level > 1 ? id : null;
      state.index = level === 3 ? index : -1;
      if (level === 3) state.focus = index;
      else if (level === 2 && before.id !== id) state.focus = 0;
      light(null);
      sync();

      const target = camFor(level, state.id, state.index);
      placeLabels(target);
      const across = before.id && state.id && before.id !== state.id;
      fly(target, level === 3 && before.level === 3 && !across ? 900 : across ? 1500 : 1350);
      if (opts.reveal) reveal();

      const m = model.find((item) => item.id === state.id);
      if (level === 1) status.textContent = "All three paths.";
      else if (level === 2) status.textContent = m.path.name + " constellation, " + m.stars.length + " moments.";
      else status.textContent = m.path.milestones[state.index].title + ", " + (state.index + 1) + " of " + m.stars.length + ".";

      if (opts.focus === "star" && m) m.stars[state.focus].button.focus({ preventScroll: true });
      else if (opts.focus === "pick" && before.id) {
        const pick = $('.c-pick[data-path="' + before.id + '"]', legend);
        if (pick) pick.focus({ preventScroll: true });
      }
    }

    function up() {
      if (state.level === 3) go(2, state.id, -1, { focus: "star" });
      else if (state.level === 2) go(1, null, -1, { focus: "pick" });
    }

    function onStarKey(event, m, index) {
      const steps = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 };
      const last = m.stars.length - 1;
      let to = null;
      if (event.key in steps) to = clamp(index + steps[event.key], 0, last);
      else if (event.key === "Home") to = 0;
      else if (event.key === "End") to = last;
      if (to === null) return;
      event.preventDefault();
      if (state.level === 3) {
        if (to !== state.index) go(3, m.id, to, {});
        m.stars[to].button.focus({ preventScroll: true });
      } else {
        state.focus = to;
        sync();
        m.stars[to].button.focus({ preventScroll: true });
      }
    }

    function step(delta) {
      const m = model.find((item) => item.id === state.id);
      const to = state.index + delta;
      if (!m || to < 0 || to >= m.stars.length) return;
      go(3, m.id, to, {});
      if ((delta < 0 ? previous : next).disabled) (delta < 0 ? next : previous).focus();
    }

    previous.addEventListener("click", () => step(-1));
    next.addEventListener("click", () => step(1));
    zoomOut.addEventListener("click", () => {
      if (state.level === 3) go(2, state.id, -1, {});
      else go(1, null, -1, { focus: "pick" });
    });
    mount.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && state.level > 1) {
        event.preventDefault();
        up();
      }
    });

    /* -- Size: rebuild when the shape of the view changes, re-aim the camera always -- */

    let pending = 0;
    function relayout() {
      pending = 0;
      const { W, H } = size();
      if (W < 10 || H < 10) return;
      const q = clamp(W / H / 1.6, 0.5, 1);
      if (!model.length || Math.abs(q - state.q) > 0.02) {
        state.q = q;
        computeModel();
        buildSky();
        buildOverlay();
        sync();
      }
      state.home = camFor(1);
      const target = camFor(state.level, state.id, state.index);
      cancelAnimationFrame(state.anim);
      state.anim = 0;
      stage.classList.remove("is-moving");
      placeLabels(target);
      apply(target);
    }
    const schedule = () => {
      if (!pending) pending = requestAnimationFrame(relayout);
    };

    relayout();
    if ("ResizeObserver" in window) new ResizeObserver(schedule).observe(view);
    else window.addEventListener("resize", schedule);
    wide.addEventListener && wide.addEventListener("change", schedule);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(schedule);
  }

  /* ---------- Theme toggle ---------- */

  function initTheme() {
    const button = $(".theme-toggle");
    const themeColor = $('meta[name="theme-color"]');

    function apply(theme) {
      root.setAttribute("data-theme", theme);
      if (themeColor) themeColor.setAttribute("content", theme === "dark" ? "#0b1320" : "#f8f7f3");
      if (button) {
        button.setAttribute("aria-label", theme === "dark" ? "Switch to light theme" : "Switch to dark theme");
      }
    }

    apply(root.getAttribute("data-theme") === "dark" ? "dark" : "light");

    if (button) {
      button.addEventListener("click", () => {
        const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
        apply(next);
        try {
          localStorage.setItem("theme", next);
        } catch (error) {
          /* storage unavailable: the choice lasts for this visit only */
        }
      });
    }

    // Follow the system setting until the visitor picks a theme themselves.
    const system = window.matchMedia("(prefers-color-scheme: dark)");
    if (system.addEventListener) {
      system.addEventListener("change", (event) => {
        let saved = null;
        try {
          saved = localStorage.getItem("theme");
        } catch (error) {
          /* ignore */
        }
        if (!saved) apply(event.matches ? "dark" : "light");
      });
    }
  }

  /* ---------- Navigation ---------- */

  function initNav() {
    const header = $(".site-header");
    const toggle = $(".nav-toggle");
    const menu = $("#nav-menu");

    const onScroll = () => header && header.classList.toggle("is-scrolled", window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });

    function setOpen(open) {
      if (!toggle || !menu) return;
      menu.classList.toggle("is-open", open);
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    }

    if (toggle && menu) {
      toggle.addEventListener("click", () => setOpen(toggle.getAttribute("aria-expanded") !== "true"));
      menu.addEventListener("click", (event) => {
        if (event.target.closest("a")) setOpen(false);
      });
      document.addEventListener("keydown", (event) => {
        if (event.key === "Escape" && toggle.getAttribute("aria-expanded") === "true") {
          setOpen(false);
          toggle.focus();
        }
      });
      document.addEventListener("click", (event) => {
        if (header && !header.contains(event.target)) setOpen(false);
      });
      window.matchMedia("(min-width: 821px)").addEventListener("change", () => setOpen(false));
    }

    // Mark the link for the section currently on screen.
    if (!("IntersectionObserver" in window) || !menu) return;
    const navLinks = $$('a[href^="#"]', menu);
    if (!navLinks.length) return;
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          navLinks.forEach((a) => {
            if (a.getAttribute("href") === "#" + entry.target.id) a.setAttribute("aria-current", "true");
            else a.removeAttribute("aria-current");
          });
        });
      },
      { rootMargin: "-40% 0px -55% 0px" }
    );
    $$("main section[id]").forEach((section) => observer.observe(section));
  }

  /* ---------- Contact button and dialog ---------- */

  function initContact() {
    const email = links.email;
    if (!email && !links.linkedin) return;

    const endpoint = (SITE.contact || {}).endpoint || "";
    const supportsDialog = typeof HTMLDialogElement === "function";
    const state = { probed: false, formReady: false, sending: false, openedAt: 0, sent: false };
    let dialog = null;
    let ui = null;

    function copyEmail(button, statusNode) {
      const done = (message, label) => {
        if (statusNode) statusNode.textContent = message;
        if (label) {
          const original = button.dataset.label || button.textContent;
          button.dataset.label = original;
          button.textContent = label;
          setTimeout(() => {
            button.textContent = original;
          }, 2500);
        }
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(email).then(
          () => done("Email address copied.", "Copied"),
          () => done("Copying did not work. The address is " + email + ".")
        );
      } else {
        done("Copying is not available here. The address is " + email + ".");
      }
    }

    // "Copy" next to the email address in the Contact section
    $$("[data-copy-email]").forEach((button) => {
      if (!email) return;
      button.hidden = false;
      button.addEventListener("click", () => copyEmail(button, $("#copy-status")));
    });

    if (!supportsDialog) return; // older browsers keep the plain links in the Contact section

    // Ask the server once whether the message form has been set up.
    function probe() {
      if (state.probed || !endpoint) return;
      state.probed = true;
      fetch(local(endpoint), { headers: { Accept: "application/json" } })
        .then((response) => (response.ok ? response.json() : null))
        .then((data) => {
          state.formReady = Boolean(data && data.configured === true);
          if (ui) syncView();
        })
        .catch(() => {
          /* no function on this host: the email and LinkedIn options stay */
        });
    }

    function field(id, label, control, optional) {
      const error = el("p", { class: "field-error", id: id + "-error", hidden: true });
      control.id = id;
      control.setAttribute("aria-describedby", id + "-error");
      return {
        control,
        error,
        node: el("div", { class: "field" }, [
          el("label", { for: id }, [label, optional && el("span", { text: " (optional)" })]),
          control,
          error,
        ]),
      };
    }

    function build() {
      const title = el("h2", { id: "contact-dialog-title", tabindex: "-1", text: "Contact Jack" });
      const close = el("button", { class: "icon-btn", type: "button", "aria-label": "Close" });
      close.innerHTML =
        '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';

      const intro = el("p", {});

      const name = field("cf-name", "Name", el("input", { name: "name", type: "text", autocomplete: "name", maxlength: "100", required: true }));
      const from = field("cf-email", "Email", el("input", { name: "email", type: "email", autocomplete: "email", maxlength: "200", required: true, inputmode: "email" }));
      const company = field("cf-company", "Company or organization", el("input", { name: "company", type: "text", autocomplete: "organization", maxlength: "150" }), true);
      const message = field("cf-message", "Message", el("textarea", { name: "message", rows: "5", maxlength: "5000", required: true }));

      // Spam trap: hidden from people and assistive technology; bots tend to fill it.
      const trap = el("div", { class: "field-trap", "aria-hidden": "true" }, [
        el("label", { for: "cf-ref" }, ["Leave this field empty"]),
        el("input", { id: "cf-ref", name: "ref_code", type: "text", tabindex: "-1", autocomplete: "off" }),
      ]);

      const status = el("p", { class: "form-status", role: "status", "aria-live": "polite" });
      const alert = el("p", { class: "form-status is-error", role: "alert", hidden: true });
      const submit = el("button", { class: "btn btn-primary", type: "submit", text: "Send message" });
      const form = el("form", { novalidate: true, hidden: true }, [name.node, from.node, company.node, message.node, trap, status, alert, submit]);

      const sentTitle = el("h3", { class: "row-title", tabindex: "-1", text: "Message sent" });
      const sentText = el("p", { class: "row-text" });
      const again = el("button", { class: "text-btn", type: "button", text: "Write another message" });
      const sent = el("div", { hidden: true }, [sentTitle, sentText, again]);

      const copy = el("button", { class: "text-btn", type: "button", text: "Copy email" });
      const copyStatus = el("p", { class: "sr-status", role: "status", "aria-live": "polite" });
      const alt = el("div", { class: "dialog-alt" }, [
        el("p", { class: "label", text: "Or reach me directly" }),
        el("p", { class: "actions" }, [
          email && el("a", { class: "text-link", href: "mailto:" + email, text: email }),
          email && copy,
          links.linkedin && anchor(links.linkedin, "LinkedIn", "text-link"),
        ]),
        copyStatus,
      ]);

      dialog = el("dialog", { class: "contact-dialog", "aria-labelledby": "contact-dialog-title" }, [
        el("div", { class: "dialog-head" }, [title, close]),
        el("div", { class: "dialog-body" }, [intro, form, sent, alt]),
      ]);
      document.body.appendChild(dialog);

      ui = { title, intro, form, status, alert, submit, sent, sentTitle, sentText, alt, fields: { name, from, company, message }, trap: $("input", trap) };

      close.addEventListener("click", () => dialog.close());
      dialog.addEventListener("click", (event) => {
        if (event.target === dialog) dialog.close(); // a click on the dimmed backdrop
      });
      copy.addEventListener("click", () => copyEmail(copy, copyStatus));
      again.addEventListener("click", () => {
        state.sent = false;
        form.reset();
        syncView();
        name.control.focus();
      });
      Object.values(ui.fields).forEach((item) => {
        item.control.addEventListener("input", () => setError(item, ""));
      });
      form.addEventListener("submit", onSubmit);
    }

    function setError(item, message) {
      item.error.textContent = message;
      item.error.hidden = !message;
      if (message) item.control.setAttribute("aria-invalid", "true");
      else item.control.removeAttribute("aria-invalid");
    }

    function syncView() {
      const showForm = state.formReady && !state.sent;
      ui.form.hidden = !showForm;
      ui.sent.hidden = !state.sent;
      ui.alt.querySelector(".label").textContent = state.formReady ? "Or reach me directly" : "Reach me directly";
      ui.intro.textContent = state.sent
        ? ""
        : state.formReady
          ? "Send a note and it will go straight to my inbox."
          : "Email is the best way to reach me right now.";
      ui.intro.hidden = state.sent;
    }

    function validate() {
      const { name, from, message } = ui.fields;
      const problems = [];
      const check = (item, text) => {
        setError(item, text);
        if (text) problems.push(item);
      };
      check(name, name.control.value.trim() ? "" : "Enter your name.");
      const address = from.control.value.trim();
      check(
        from,
        !address
          ? "Enter your email address so I can reply."
          : /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(address)
            ? ""
            : "Enter an email address in the format name@example.com."
      );
      const text = message.control.value.trim();
      check(message, !text ? "Write a message." : text.length < 10 ? "Add a little more detail (at least 10 characters)." : "");
      return problems;
    }

    function setSending(sending) {
      state.sending = sending;
      ui.submit.setAttribute("aria-disabled", sending ? "true" : "false");
      ui.submit.textContent = sending ? "Sending…" : "Send message";
      ui.form.setAttribute("aria-busy", sending ? "true" : "false");
    }

    function onSubmit(event) {
      event.preventDefault();
      if (state.sending) return; // one request at a time

      ui.alert.hidden = true;
      ui.alert.textContent = "";
      const problems = validate();
      if (problems.length) {
        ui.status.textContent = problems.length === 1 ? "One field needs attention." : problems.length + " fields need attention.";
        problems[0].control.focus();
        return;
      }

      const { name, from, company, message } = ui.fields;
      const payload = {
        name: name.control.value.trim(),
        email: from.control.value.trim(),
        company: company.control.value.trim(),
        message: message.control.value.trim(),
        ref_code: ui.trap.value,
        elapsed: Date.now() - state.openedAt,
      };

      setSending(true);
      ui.status.textContent = "Sending your message…";
      const controller = "AbortController" in window ? new AbortController() : null;
      const timer = controller && setTimeout(() => controller.abort(), 20000);

      fetch(local(endpoint), {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(payload),
        signal: controller ? controller.signal : undefined,
      })
        .then((response) => response.json().catch(() => null).then((data) => ({ ok: response.ok, data })))
        .then(({ ok, data }) => {
          // Success is shown only when the server confirms the message was accepted for delivery.
          if (!ok || !data || data.ok !== true) throw new Error((data && data.error) || "not accepted");
          state.sent = true;
          ui.status.textContent = "";
          ui.sentText.textContent = "Thank you, " + payload.name.split(/\s+/)[0] + ". Your message has been sent.";
          syncView();
          ui.sentTitle.focus();
        })
        .catch(() => {
          // Nothing is cleared, so the visitor can retry or copy their text into an email.
          ui.status.textContent = "";
          ui.alert.textContent =
            "Your message was not sent. Nothing you wrote has been lost. Try again, or email me at " + (email || "the address below") + ".";
          ui.alert.hidden = false;
        })
        .then(() => {
          if (timer) clearTimeout(timer);
          setSending(false);
        });
    }

    function open() {
      probe();
      if (!dialog) build();
      if (dialog.open) return;
      state.openedAt = Date.now();
      syncView();
      dialog.showModal();
      ui.title.focus();
    }

    // The "Send me an email" button in the Contact section opens the form.
    $$("[data-contact-open]").forEach((trigger) => {
      trigger.hidden = false;
      trigger.addEventListener("click", (event) => {
        event.preventDefault();
        open();
      });
      ["pointerenter", "focus", "touchstart"].forEach((type) => trigger.addEventListener(type, probe, { passive: true, once: true }));
    });
  }

  /* ---------- Video (the Selah testimony) ---------- */

  // A link with data-video-open="dialog-id" opens that dialog and starts the video. The
  // click is handled for the whole page, so links drawn later (a journey moment) work too.
  // Without dialog support, or with a modifier key held, the link goes to the testimony page.
  function initVideo() {
    let opener = null;

    document.addEventListener("click", (event) => {
      const trigger = event.target.closest ? event.target.closest("[data-video-open]") : null;
      if (!trigger || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const dialog = document.getElementById(trigger.dataset.videoOpen);
      if (!dialog || typeof dialog.showModal !== "function") return;
      event.preventDefault();
      opener = trigger;
      dialog.showModal();
      const video = $("video", dialog);
      if (video) {
        const playing = video.play();
        if (playing && playing.catch) playing.catch(() => {});
      }
    });

    $$("dialog.video-dialog").forEach((dialog) => {
      const video = $("video", dialog);
      dialog.addEventListener("close", () => {
        if (video) video.pause();
        if (opener && opener.isConnected) opener.focus({ preventScroll: true });
      });
      $$("[data-dialog-close]", dialog).forEach((button) => button.addEventListener("click", () => dialog.close()));
      // A click on the dimmed backdrop closes it too.
      dialog.addEventListener("click", (event) => {
        if (event.target === dialog) dialog.close();
      });
    });
  }

  /* ---------- Start ---------- */

  // Each step is isolated so a mistake in one content entry cannot blank the page.
  [applyLinks, renderToday, renderJourney, renderVentures, renderWork, renderExperience, renderEducation].forEach((step) => {
    try {
      step();
    } catch (error) {
      console.error("Problem rendering content (" + step.name + "):", error);
    }
  });

  const year = $("#year");
  if (year) year.textContent = new Date().getFullYear();

  initTheme();
  initNav();
  initContact();
  initVideo();
})();
