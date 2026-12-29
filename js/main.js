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

    function row(item) {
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
      return el("article", { class: "xp" }, [el("p", { class: "meta xp-date", text: item.date }), body]);
    }

    // Entries are listed earliest first. Group them by term; the newest term comes first.
    const terms = [];
    items.forEach((item) => {
      const name = item.term || "";
      let group = terms.find((t) => t.name === name);
      if (!group) terms.push((group = { name, items: [] }));
      group.items.push(item);
    });
    terms.reverse();

    terms.forEach((group) => {
      const rows = el("div", { class: "rows" }, group.items.map(row));
      if (terms.length > 1 && group.name) target.appendChild(el("h3", { class: "term-title", text: group.name }));
      target.appendChild(rows);
    });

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
    const coarse = window.matchMedia("(pointer: coarse)");
    const state = { level: 1, id: null, index: -1, focus: 0, cam: null, home: null, frame: null, q: 0, hot: null, engaged: false, visible: true };
    const centerPath = paths.find((path) => path.milestones.some((m) => m.center));
    const centerIndex = centerPath ? centerPath.milestones.findIndex((m) => m.center) : -1;
    const tone = getComputedStyle(section || root);
    const color = (id) => (tone.getPropertyValue("--c-" + id) || "").trim() || { faith: "#c5a46d", career: "#7895b5" }[id] || "#eae8e2";

    /* -- The parts of the map -- */

    const status = el("p", { class: "sr-only", "aria-live": "polite" });
    const hint = el("p", { class: "sr-only", id: "c-hint", text: "Use the arrow keys to move between moments, Enter to open one, and Escape to zoom out." });
    const crumbs = el("nav", { class: "c-crumbs", "aria-label": "Where you are on the map" });
    const control = (label, icon) =>
      el("button", { class: "c-ctl", type: "button", "aria-label": label, title: label }, [el("span", { class: "c-ic " + icon, "aria-hidden": "true" })]);
    const zoomOutButton = control("Zoom out", "c-ic-minus");
    const zoomInButton = control("Zoom in", "c-ic-plus");
    const resetButton = control("Reset view", "c-ic-reset");
    const controls = el("div", { class: "c-controls", role: "group", "aria-label": "Map view" }, [zoomOutButton, zoomInButton, resetButton]);
    const bar = el("div", { class: "c-bar" }, [crumbs, controls]);

    const sky = svg("svg", { class: "c-sky", focusable: "false", "aria-hidden": "true", preserveAspectRatio: "xMidYMid meet" });
    const overlay = el("div", { class: "c-overlay" });
    const tip = el("p", { class: "c-tip", "aria-hidden": "true" });
    const view = el("div", { class: "c-view" }, [sky, overlay, tip]);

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
    ]);
    const centerButton = $(".c-center-btn", caption);
    if (centerButton) centerButton.addEventListener("click", () => go(3, centerPath.id, centerIndex, { focus: "star", reveal: true }));

    mount.append(bar, stage, legend, caption, hint, status);

    /* -- Where everything sits -- */

    let model = [];
    let christ = null;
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
        return { path, id: path.id, stars, edges, tether, name, box, hull: hull(stars), color: color(path.id) };
      });
    }

    // The outline around a path's stars (counter-clockwise), used to keep the camera near them.
    function hull(points) {
      const pts = points.map((p) => ({ x: p.x, y: p.y })).sort((a, b) => a.x - b.x || a.y - b.y);
      if (pts.length < 3) return pts;
      const cross = (o, a, b) => (a.x - o.x) * (b.y - o.y) - (a.y - o.y) * (b.x - o.x);
      const lower = [];
      const upper = [];
      pts.forEach((p) => {
        while (lower.length > 1 && cross(lower[lower.length - 2], lower[lower.length - 1], p) <= 0) lower.pop();
        lower.push(p);
      });
      pts.slice().reverse().forEach((p) => {
        while (upper.length > 1 && cross(upper[upper.length - 2], upper[upper.length - 1], p) <= 0) upper.pop();
        upper.push(p);
      });
      return lower.slice(0, -1).concat(upper.slice(0, -1));
    }

    /* -- Drawing the sky -- */

    function gradient(id, stops) {
      return svg("radialGradient", { id }, stops.map(([offset, stopColor, opacity]) => svg("stop", { offset, "stop-color": stopColor, "stop-opacity": opacity })));
    }

    let far = null;
    let haze = null;
    let deep = null;
    let layers = [];
    let dots = []; // the smallest stars, kept at least a pixel across (see sharpen)
    let scaled = []; // groups whose stars hold their size as the camera zooms
    const painted = { s: 0 };

    function buildSky() {
      sky.textContent = "";
      dots = [];
      scaled = [];
      painted.s = 0;
      const defs = svg("defs", {}, [
        gradient("cj-christ", [[0, "#fff6e2", 0.95], [0.12, "#f4dfb2", 0.55], [0.45, color("faith"), 0.16], [1, color("faith"), 0]]),
        gradient("cj-christ-aura", [[0, "#f4dfb2", 0.2], [0.35, color("faith"), 0.08], [1, color("faith"), 0]]),
        gradient("cj-christ-inner", [[0, "#fffaf0", 1], [0.45, "#fff1d2", 0.5], [1, "#f4dfb2", 0]]),
        gradient("cj-cloud-navy", [[0, "#243a5e", 0.22], [0.55, "#1a2c4a", 0.08], [1, "#1a2c4a", 0]]),
        gradient("cj-cloud-gold", [[0, color("faith"), 0.06], [0.6, color("faith"), 0.02], [1, color("faith"), 0]]),
        gradient("cj-fore", [[0, "#f3f0e9", 0.5], [0.4, "#f3f0e9", 0.12], [1, "#f3f0e9", 0]]),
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
        defs.appendChild(gradient("cj-halo-" + m.id, [[0, m.color, 0.8], [0.28, m.color, 0.36], [0.62, m.color, 0.09], [1, m.color, 0]]));
      });
      sky.appendChild(defs);

      // Layers of decorative sky, from far to near. Each drifts at its own pace as the camera moves.
      const rand = seeded(7);
      // depth: how far the layer moves with the camera; seen: the zoom (against the overview) at which it is first clearly visible
      const field = (cls, count, area, radius, alpha, twinkleEvery, depth, seen) => {
        const group = svg("g", { class: cls });
        for (let i = 0; i < count; i++) {
          const r = Number(radius().toFixed(2));
          const a = Number(alpha().toFixed(2));
          const dot = svg("circle", { cx: (area[0] + rand() * area[2]).toFixed(1), cy: (area[1] + rand() * area[3]).toFixed(1), r, opacity: a });
          const tw = Boolean(twinkleEvery && i % twinkleEvery === 0);
          if (tw) {
            dot.setAttribute("class", "tw");
            dot.style.animationDuration = (4 + rand() * 6).toFixed(1) + "s";
            dot.style.animationDelay = (-rand() * 10).toFixed(1) + "s";
          }
          dots.push({ el: dot, r, a, p: depth, seen, tw });
          group.appendChild(dot);
        }
        return group;
      };

      const clouds = svg("g", { class: "c-clouds" });
      [
        [380, 260, 520, 260, "navy"], [1240, 640, 560, 300, "navy"], [820, 980, 640, 240, "navy"],
        [1080, 180, 380, 200, "gold"], [560, 640, 420, 220, "gold"], [-80, 760, 420, 260, "navy"],
      ].forEach(([cx, cy, rx, ry, tint]) => clouds.appendChild(svg("ellipse", { cx, cy, rx, ry, fill: "url(#cj-cloud-" + tint + ")" })));

      far = field("c-far", 380, [-700, -450, 3000, 1900], () => (rand() < 0.08 ? 1.3 + rand() * 0.5 : 0.45 + rand() * 0.6), () => 0.1 + rand() * 0.35, 11, 0.25, 1);
      const mid = field("c-mid", 120, [-300, -250, 2200, 1500], () => 0.7 + rand() * 0.9, () => 0.2 + rand() * 0.5, 4, 0.55, 1);
      // Fine detail that only appears as the camera moves in.
      deep = field("c-deep", 220, [-120, -80, 1840, 1160], () => 0.3 + rand() * 0.45, () => 0.3 + rand() * 0.5, 9, 0.85, 1.6);
      const fore = svg("g", { class: "c-fore" });
      for (let i = 0; i < 9; i++) {
        fore.appendChild(svg("circle", { cx: (-200 + rand() * 2000).toFixed(1), cy: (-150 + rand() * 1300).toFixed(1), r: (3 + rand() * 3).toFixed(1), fill: "url(#cj-fore)", opacity: (0.25 + rand() * 0.25).toFixed(2) }));
      }

      haze = svg("g", { class: "c-haze" });
      model.forEach((m) => {
        haze.appendChild(svg("ellipse", { cx: m.box.x + m.box.w / 2, cy: m.box.y + m.box.h / 2, rx: m.box.w * 0.75 + 120, ry: m.box.h * 0.75 + 110, fill: "url(#cj-haze-" + m.id + ")" }));
      });

      [far, clouds, mid, haze, deep, fore].forEach((layer) => sky.appendChild(layer));
      layers = [[far, 0.25], [clouds, 0.4], [mid, 0.55], [haze, 0.6], [deep, 0.85], [fore, 1.5]];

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
          const dimR = Number((0.7 + r2() * 0.8).toFixed(2));
          const dimDot = svg("circle", { class: "c-st-s", r: dimR });
          const star = svg("g", { class: "c-dim" + (placed % 4 === 0 ? " tw" : ""), transform: "translate(" + x.toFixed(1) + " " + y.toFixed(1) + ")", style: placed % 4 === 0 ? "animation-delay:" + (-r2() * 7).toFixed(1) + "s" : null }, [dimDot]);
          dots.push({ el: dimDot, r: dimR, a: 0.7, dim: true });
          extra.appendChild(star);
          if (placed % 5 === 0) {
            const host = m.stars.reduce((best, s) => (Math.hypot(s.x - x, s.y - y) < Math.hypot(best.x - x, best.y - y) ? s : best), m.stars[0]);
            extra.insertBefore(svg("line", { class: "c-spur", x1: x.toFixed(1), y1: y.toFixed(1), x2: host.x.toFixed(1), y2: host.y.toFixed(1) }), extra.firstChild);
          }
          placed++;
        }
        group.appendChild(extra);

        const lines = svg("g", { class: "c-lines" });
        const join = (line, ends) => {
          ends.forEach((star) => star && (star.lines = (star.lines || []).concat(line)));
          lines.appendChild(line);
        };
        m.edges.forEach((edge) => {
          join(svg("line", {
            class: "c-edge" + (edge.branch ? " is-branch" : "") + (edge.ahead ? " is-ahead" : (edge.a.center || edge.b.center ? " is-christ" : "")),
            x1: edge.a.x.toFixed(1), y1: edge.a.y.toFixed(1), x2: edge.b.x.toFixed(1), y2: edge.b.y.toFixed(1),
          }), [edge.a, edge.b]);
        });
        if (m.tether) {
          join(svg("line", { class: "c-tether", x1: m.tether.a.x.toFixed(1), y1: m.tether.a.y.toFixed(1), x2: m.tether.b.x.toFixed(1), y2: m.tether.b.y.toFixed(1) }), [m.tether.a]);
        }
        group.appendChild(lines);

        group.appendChild(svg("polyline", { class: "c-hit", points: m.stars.map((s) => s.x.toFixed(1) + "," + s.y.toFixed(1)).join(" ") }));

        const r3 = seeded(211 + p * 17);
        m.stars.forEach((s) => {
          if (s.center) return; // drawn as the central star
          const key = Boolean(s.moment.highlight) && !s.future;
          s.node = svg("g", { class: "c-st" + (s.future ? " is-future" : "") + (key ? " is-key" : ""), transform: "translate(" + s.x.toFixed(1) + " " + s.y.toFixed(1) + ")" }, [
            svg("g", { class: "c-st-s", style: "--k:" + s.k }, [
              // Moments that matter most glow softly, each on its own rhythm.
              key && svg("circle", { class: "c-st-halo", r: 30, fill: "url(#cj-halo-" + m.id + ")", style: "--dur:" + (5.4 + r3() * 2.2).toFixed(2) + "s;--delay:" + (-r3() * 7).toFixed(2) + "s" }),
              svg("circle", { class: "c-st-glow", r: 11, fill: "url(#cj-glow-" + m.id + ")" }),
              svg("circle", { class: "c-st-ring", r: 7.5 }),
              svg("circle", { class: "c-st-core", r: 2.7 }),
            ]),
          ]);
          group.appendChild(s.node);
        });

        group.addEventListener("pointerenter", () => state.level === 1 && hoverPath(m.id));
        group.addEventListener("pointerleave", () => state.level === 1 && hoverPath(null));
        group.addEventListener("click", () => state.level === 1 && go(2, m.id, -1, { reveal: true }));
        scaled.push(group);
        sky.appendChild(group);
      });

      const center = svg("g", { class: "c-christ", transform: "translate(" + christ.x + " " + christ.y + ")" }, [
        svg("g", { class: "c-st-s" }, [
          svg("circle", { class: "c-christ-aura", r: 150, fill: "url(#cj-christ-aura)" }),
          svg("circle", { class: "c-christ-glow", r: 64, fill: "url(#cj-christ)" }),
          svg("circle", { class: "c-christ-inner", r: 20, fill: "url(#cj-christ-inner)" }),
          svg("rect", { class: "c-flare", x: -1.1, y: -58, width: 2.2, height: 116, fill: "url(#cj-flare-v)" }),
          svg("rect", { class: "c-flare", x: -34, y: -1, width: 68, height: 2, fill: "url(#cj-flare-h)", transform: "translate(0 -9)" }),
          svg("circle", { class: "c-st-ring", r: 11 }),
          svg("circle", { class: "c-christ-core", r: 5.2 }),
        ]),
      ]);
      center.addEventListener("click", () => state.level === 1 && centerPath && go(3, centerPath.id, centerIndex, { reveal: true }));
      scaled.push(center);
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
          node.addEventListener("pointerenter", () => hoverPath(m.id));
          node.addEventListener("pointerleave", () => hoverPath(null));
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
          node.addEventListener("pointerenter", () => hover(s, true));
          node.addEventListener("pointerleave", () => hover(s, false));
          node.addEventListener("focus", () => heat(s, true));
          node.addEventListener("blur", () => heat(s, false));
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
    }

    function heat(star, on) {
      if (on) state.hot = star;
      else if (state.hot === star) state.hot = null;
      if (star.node) star.node.classList.toggle("is-hot", on);
      if (star.button) star.button.classList.toggle("is-hot", on);
      (star.lines || []).forEach((line) => line.classList.toggle("is-hot", on));
    }

    function light(id) {
      if (state.level !== 1) id = null;
      stage.classList.toggle("is-hovering", Boolean(id));
      $$(".c-const", sky).forEach((group) => group.classList.toggle("is-lit", group.dataset.path === id));
      $$(".c-region", overlay).forEach((node) => node.classList.toggle("is-lit", node.dataset.path === id));
    }

    // Hover follows the pointer, but not while the sky glides under a still cursor: every star
    // the camera passed would light up and fade again. The latest hover is applied once it rests.
    let wantHot = null;
    let wantLit = null;
    function hover(star, on) {
      if (on) wantHot = star;
      else if (wantHot === star) wantHot = null;
      if (!motion.moving) heat(star, on);
    }

    function hoverPath(id) {
      wantLit = id;
      if (!motion.moving) light(id);
    }

    function catchHover() {
      const focused = state.hot && state.hot.button === document.activeElement;
      if (state.hot !== wantHot && !focused) {
        if (state.hot) heat(state.hot, false);
        if (wantHot) heat(wantHot, true);
      }
      light(wantLit);
    }

    /* -- The camera -- */

    const clamp = (value, low, high) => Math.max(low, Math.min(high, value));
    // The view's exact size, measured on each layout: the sky and the labels use the same numbers.
    let dims = { W: 1, H: 1 };
    const size = () => dims;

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
      sky.setAttribute("viewBox", [vx, vy, W / cam.s, H / cam.s].map((n) => n.toFixed(3)).join(" "));
      // Only the zoom changes these; panning leaves them alone. They are set on the groups that
      // need them, not on the whole sky, so the background stars are not restyled every frame.
      if (cam.s !== painted.s) {
        painted.s = cam.s;
        const ss = Math.pow(cam.s, -0.55).toFixed(4);
        scaled.forEach((group) => group.style.setProperty("--ss", ss));
        const home = state.home || cam;
        if (deep) deep.style.opacity = (clamp((cam.s / home.s - 1.2) / 1.4, 0, 1) * 0.9).toFixed(3);
      }
      layers.forEach(([layer, p]) => layer.setAttribute("transform", depth(cam, p)));
      items.forEach((item) => {
        const x = (item.x - vx) * cam.s;
        const y = (item.y - vy) * cam.s;
        item.node.style.transform = "translate3d(" + x.toFixed(2) + "px," + y.toFixed(2) + "px,0)";
      });
    }

    // Stars smaller than a pixel shimmer as they move across the screen's pixels. Draw each at
    // least MIN_DOT across where it is smallest, and dim it to match, so it gives the same light.
    const MIN_DOT = 0.6;
    function sharpen() {
      const home = state.home.s;
      dots.forEach((d) => {
        const scale = d.dim ? Math.pow(home, 0.45) : home * Math.pow(d.seen, d.p);
        const px = d.r * scale;
        const f = px < MIN_DOT ? (px / MIN_DOT) ** 2 : 1;
        d.el.setAttribute("r", (f < 1 ? MIN_DOT / scale : d.r).toFixed(2));
        if (d.dim) d.el.style.opacity = f < 1 ? (d.a * f).toFixed(3) : "";
        else d.el.setAttribute("opacity", (d.a * f).toFixed(3));
        if (d.tw) d.el.style.setProperty("--f", f.toFixed(3));
      });
    }

    const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
    const mix = (a, b, t) => a + (b - a) * t;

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

    const TAG_FADE = 200;

    const tagShown = (item) => Boolean(item.place) && !item.node.classList.contains("is-tagless");
    // The label under the pointer stays exactly where it is, so it never moves away from
    // someone about to click it; the rest work around it.
    const pinned = (item) => Boolean(state.hot) && item.star === state.hot && tagShown(item);

    // The labels to place, most important first: the selected moment, the one under the pointer,
    // Christ, then any label already showing, so one in view is not displaced by one appearing.
    function labelQueue() {
      const level = state.level;
      const queue = items.filter((item) => item.tag && (level === 1 ? item.kind === "note" : item.kind === "star" && item.path === state.id));
      const rank = (item) => (item.star && item.star.index === state.index ? 0 : pinned(item) ? 0.5 : item.star && item.star.center ? 1 : tagShown(item) ? 2 : 3);
      return queue.sort((a, b) => rank(a) - rank(b));
    }

    function hideTag(item) {
      clearTimeout(item.swap);
      item.swap = 0;
      item.node.classList.add("is-tagless");
    }

    function putTag(item, place) {
      item.tag.style.transform = "translate(" + place.dx.toFixed(1) + "px," + place.dy.toFixed(1) + "px)";
      item.tag.dataset.side = place.side;
    }

    function showTag(item, place) {
      clearTimeout(item.swap);
      item.swap = 0;
      const showing = !item.node.classList.contains("is-tagless");
      const moving = item.place && item.place.side !== place.side;
      item.place = place;
      if (showing && moving) {
        // A label that changes sides fades out, moves while unseen, and fades back in.
        item.node.classList.add("is-tagless");
        item.swap = setTimeout(() => {
          item.swap = 0;
          putTag(item, place);
          item.node.classList.remove("is-tagless");
        }, TAG_FADE);
        return;
      }
      putTag(item, place);
      item.node.classList.remove("is-tagless");
    }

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

      const taken = [];
      // Region names sit where they are drawn; everything else works around them.
      items.forEach((item) => {
        if (item.kind !== "region") return;
        const p = project(cam, item.x, item.y);
        const w = item.node.firstChild.offsetWidth;
        const h = item.node.firstChild.offsetHeight;
        if (level === 1) taken.push({ x: p.x - w / 2, y: p.y - h / 2, w, h });
      });

      const queue = labelQueue();
      items.forEach((item) => {
        if (item.tag && !queue.includes(item)) hideTag(item);
      });

      queue.forEach((item) => {
        const p = project(cam, item.x, item.y);
        if (pinned(item) && !(item.star.index === state.index)) {
          taken.push({ x: p.x + item.place.dx, y: p.y + item.place.dy, w: item.place.w, h: item.place.h });
          return;
        }
        const w = item.tag.offsetWidth;
        const h = item.tag.offsetHeight;
        const g = (item.r || 9) + 6;
        const d = g * 0.72;
        const showing = tagShown(item);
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
          // A label already showing may run past the rim of the map: it travels with its star and
          // the view clips it, rather than jumping sides each time the map stops. Only the moment
          // panel beside the map is kept clear.
          const keep = showing && item.place.side === side && !(level === 3 && wide.matches && box.x + box.w > bounds.x + bounds.w);
          if (!keep && (box.x < bounds.x || box.y < bounds.y || box.x + box.w > bounds.x + bounds.w || box.y + box.h > bounds.y + bounds.h)) return;
          if (taken.some((other) => overlaps(box, other, 4))) return;
          if (dots.some((dot) => dot.star !== item.star && overlaps(box, { x: dot.p.x - dot.r, y: dot.p.y - dot.r, w: dot.r * 2, h: dot.r * 2 }, 2))) return;
          // A label already showing keeps its side unless another is clearly better.
          const stay = showing && item.place.side === side ? 1.2 : 0;
          const score = cost - stay + segs.filter(([a, b]) => hitsRect(a, b, { x: box.x + 2, y: box.y + 2, w: box.w - 4, h: box.h - 4 })).length * 2.5;
          if (!best || score < best.score) best = { side, dx, dy, box, score };
        });
        const forced = item.star && item.star.index === state.index;
        if (!best && forced) best = { side: "right", dx: g, dy: -h / 2, box: { x: p.x + g, y: p.y - h / 2, w, h } };
        if (!best) {
          hideTag(item);
          return;
        }
        taken.push(best.box);
        showTag(item, { side: best.side, dx: best.dx, dy: best.dy, w, h });
      });
    }

    // While the camera moves, labels keep their places. One that comes to overlap a more
    // important label fades out; nothing appears or moves until the camera rests.
    function guardLabels(cam) {
      if (state.level === 1) return;
      const boxes = [];
      labelQueue().forEach((item) => {
        if (!item.place || item.node.classList.contains("is-tagless")) return;
        const p = project(cam, item.x, item.y);
        const box = { x: p.x + item.place.dx, y: p.y + item.place.dy, w: item.place.w, h: item.place.h };
        const forced = item.star && item.star.index === state.index;
        if (!forced && boxes.some((other) => overlaps(box, other, 2))) {
          hideTag(item);
          return;
        }
        boxes.push(box);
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
      // On a phone the moment's title is left to the panel below, so the bar stays one line.
      const last = sep();
      const moment = here(m.path.milestones[state.index].title);
      last.classList.add("is-moment");
      moment.classList.add("is-moment");
      crumbs.appendChild(last);
      crumbs.appendChild(moment);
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
      tip.textContent = coarse.matches ? "Drag to explore · Pinch to zoom · Tap a star" : "Drag to explore · Scroll to zoom · Select a star";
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

      const target = opts.fly === false ? Object.assign({}, state.cam) : camFor(level, state.id, state.index);
      setFrame(level, state.id, state.index);
      // Arriving by zoom rather than flight: the camera stays where the visitor has it.
      if (opts.fly === false) {
        loosen();
        const lim = limits();
        if (motion.goal) motion.goal = clamp(motion.goal, lim.min, lim.max);
        else if (state.cam && state.cam.s < lim.min) {
          const area = mapArea();
          motion.goal = lim.min;
          motion.ax = area.x + area.w / 2;
          motion.ay = area.y + area.h / 2;
          wake();
        }
      }
      placeLabels(target);
      const across = before.id && state.id && before.id !== state.id;
      if (opts.fly !== false) fly(target, level === 3 && before.level === 3 && !across ? 900 : across ? 1500 : 1350);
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
      if ((delta < 0 ? previous : next).disabled) (delta < 0 ? next : previous).focus({ preventScroll: true });
    }

    previous.addEventListener("click", () => step(-1));
    next.addEventListener("click", () => step(1));
    zoomInButton.addEventListener("click", () => zoomBy(1.6));
    zoomOutButton.addEventListener("click", () => zoomBy(1 / 1.6));
    resetButton.addEventListener("click", () => go(state.level, state.id, state.index, {}));
    mount.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && state.level > 1) {
        event.preventDefault();
        up();
      } else if ((event.key === "+" || event.key === "=") && !event.metaKey && !event.ctrlKey) {
        event.preventDefault();
        zoomBy(1.4);
      } else if ((event.key === "-" || event.key === "_") && !event.metaKey && !event.ctrlKey) {
        event.preventDefault();
        zoomBy(1 / 1.4);
      }
    });

    /* -- Exploring freely: one loop moves the camera --
       Flights between levels, drags, pinches, wheel zoom, momentum and edge panning all run
       through frame(), once per display frame, so the sky, the stars, the lines and the labels
       always move together. Zooming far enough out of a moment or a path moves up to the level
       above it, without taking the camera away from where the visitor has it. */

    const motion = { raf: 0, last: 0, vx: 0, vy: 0, goal: 0, ax: 0, ay: 0, px: 0, py: 0, inside: false, edgeSince: 0, drag: false, dx: 0, dy: 0, flight: null, home: null, movedAt: 0, guardAt: 0, settled: true, moving: false };
    const pointers = new Map();
    let press = null;
    let pinch = null;
    let swallow = false;
    let lastPageScroll = 0;
    window.addEventListener("scroll", () => (lastPageScroll = performance.now()), { passive: true });

    function viewRect(cam) {
      const { W, H } = size();
      return { x: cam.x - cam.fx / cam.s, y: cam.y - cam.fy / cam.s, w: W / cam.s, h: H / cam.s };
    }

    const grow = (r, k) => ({ x: r.x - r.w * k, y: r.y - r.h * k, w: r.w * (1 + 2 * k), h: r.h * (1 + 2 * k) });

    // How far the camera may roam: the whole sky on the overview, the chosen path once inside it.
    function setFrame(level, id) {
      if (!state.home) return;
      if (level === 1 || !id) {
        state.frame = { rect: viewRect(state.home) };
        return;
      }
      // Inside a path, the middle of the map stays over that path's stars, or just beyond its outline.
      state.frame = { hull: model.find((m) => m.id === id).hull, slack: 0 };
    }

    function nearestOnHull(poly, x, y) {
      let inside = poly.length > 2;
      let best = null;
      for (let i = 0; i < poly.length; i++) {
        const a = poly[i];
        const b = poly[(i + 1) % poly.length];
        if ((b.x - a.x) * (y - a.y) - (b.y - a.y) * (x - a.x) < 0) inside = false;
        const len = (b.x - a.x) ** 2 + (b.y - a.y) ** 2 || 1;
        const t = clamp(((x - a.x) * (b.x - a.x) + (y - a.y) * (b.y - a.y)) / len, 0, 1);
        const q = { x: a.x + t * (b.x - a.x), y: a.y + t * (b.y - a.y) };
        const d = Math.hypot(x - q.x, y - q.y);
        if (!best || d < best.d) best = { x: q.x, y: q.y, d };
      }
      return inside ? null : best;
    }

    // A camera already outside the frame (a flight cut short, a level changed by zooming) is
    // given room where it is, and the room is taken back as the camera returns, so it never jumps.
    function loosen() {
      const F = state.frame;
      const cam = state.cam;
      if (!F || !cam) return;
      if (F.hull) {
        const q = nearestOnHull(F.hull, cam.x, cam.y);
        F.slack = q ? q.d : 0;
        return;
      }
      const R = frameRect(F, cam.s);
      const v = viewRect(cam);
      const out = { l: Math.max(0, R.x - v.x), r: Math.max(0, v.x + v.w - R.x - R.w), t: Math.max(0, R.y - v.y), b: Math.max(0, v.y + v.h - R.y - R.h) };
      F.out = out.l || out.r || out.t || out.b ? Object.assign(out, { l0: out.l, r0: out.r, t0: out.t, b0: out.b, s: cam.s }) : null;
    }

    // On the overview the sky may be moved a little once zoomed in, and not at all when fully out,
    // so zooming all the way out always ends on the whole sky, centered.
    function frameRect(F, s) {
      return grow(F.rect, 0.06 * clamp((s / state.home.s - 1) / 0.25, 0, 1));
    }

    function bound(cam) {
      const F = state.frame;
      if (!F) return cam;
      if (F.hull) {
        const a = mapArea();
        const reach = Math.max((Math.min(a.w, a.h) * 0.22) / cam.s, F.slack);
        const q = nearestOnHull(F.hull, cam.x, cam.y);
        if (q && q.d > reach) {
          cam.x = q.x + ((cam.x - q.x) * reach) / q.d;
          cam.y = q.y + ((cam.y - q.y) * reach) / q.d;
        }
        // Once the camera is back near the path, the allowance shrinks to normal.
        if (q && q.d < F.slack) F.slack = q.d;
        return cam;
      }
      const { W, H } = size();
      const o = F.out;
      let l = 0;
      let r = 0;
      let t = 0;
      let b = 0;
      if (o) {
        // The room given shrinks to nothing as the camera zooms back out to the overview.
        const home = state.home.s;
        const k = o.s > home ? clamp((cam.s - home) / (o.s - home), 0, 1) : 0;
        l = Math.min(o.l, o.l0 * k);
        r = Math.min(o.r, o.r0 * k);
        t = Math.min(o.t, o.t0 * k);
        b = Math.min(o.b, o.b0 * k);
      }
      const axis = (c, f, px, lo, len) => {
        const span = px / cam.s;
        if (span >= len) return lo + (len - span) / 2 + f / cam.s;
        return clamp(c, lo + f / cam.s, lo + len - (px - f) / cam.s);
      };
      const R = frameRect(F, cam.s);
      cam.x = axis(cam.x, cam.fx, W, R.x - l, R.w + l + r);
      cam.y = axis(cam.y, cam.fy, H, R.y - t, R.h + t + b);
      if (o) {
        const v = viewRect(cam);
        o.l = Math.min(l, Math.max(0, R.x - v.x));
        o.r = Math.min(r, Math.max(0, v.x + v.w - R.x - R.w));
        o.t = Math.min(t, Math.max(0, R.y - v.y));
        o.b = Math.min(b, Math.max(0, v.y + v.h - R.y - R.h));
        if (!(o.l || o.r || o.t || o.b)) F.out = null;
      }
      return cam;
    }

    function limits() {
      const home = state.home.s;
      return { min: home * (state.level === 1 ? 1 : 0.85), max: Math.max(3.2, home * 4) };
    }

    function mapArea() {
      const { W, H } = size();
      return state.level === 3 && wide.matches ? { x: 0, y: 0, w: W * 0.6, h: H } : { x: 0, y: 0, w: W, h: H };
    }

    // While the camera glides (a flight, a drag, a pinch, a zoom, momentum), hover waits.
    function setMoving(on) {
      if (motion.moving === on) return;
      motion.moving = on;
      stage.classList.toggle("is-moving", on);
    }

    function halt() {
      cancelAnimationFrame(motion.raf);
      motion.raf = 0;
      motion.vx = motion.vy = 0;
      motion.goal = 0;
      motion.dx = motion.dy = 0;
      motion.flight = null;
      motion.home = null;
    }

    function wake() {
      if (motion.raf || !state.cam) return;
      motion.last = performance.now();
      motion.raf = requestAnimationFrame(frame);
    }

    function fly(target, ms) {
      halt();
      if (!state.cam || ms <= 0 || reduceMotion.matches) {
        apply(target);
        rest();
        return;
      }
      motion.flight = { from: Object.assign({}, state.cam), to: target, start: performance.now(), ms };
      motion.settled = false;
      wake();
    }

    // The visitor takes the camera: a flight under way stops where it is.
    function takeOver() {
      if (motion.flight) {
        motion.flight = null;
        loosen();
      }
      stage.classList.add("is-explored");
    }

    // The camera has come to rest: catch up on hover, then settle the labels.
    function rest() {
      motion.settled = true;
      setMoving(false);
      catchHover();
      placeLabels(state.cam);
    }

    function zoomBy(factor, ax, ay) {
      if (!state.cam) return;
      takeOver();
      const area = mapArea();
      const lim = limits();
      motion.goal = clamp((motion.goal || state.cam.s) * factor, lim.min, lim.max);
      // Zooming back in is the visitor choosing a place: stop drifting toward the framing above.
      if (factor > 1) motion.home = null;
      motion.ax = ax === undefined ? area.x + area.w / 2 : ax;
      motion.ay = ay === undefined ? area.y + area.h / 2 : ay;
      wake();
    }

    // Edge panning: near the rim of the map the camera drifts that way, faster nearer the edge.
    function edgePush(now) {
      if (!motion.inside || motion.drag || pinch || state.level === 1 || state.hot || reduceMotion.matches || !state.visible) {
        motion.edgeSince = 0;
        return null;
      }
      const a = mapArea();
      const zone = clamp(Math.min(a.w, a.h) * 0.13, 36, 120);
      const lean = (v, lo, hi) => {
        if (v < lo + zone) return -Math.pow(clamp((lo + zone - v) / zone, 0, 1), 2);
        if (v > hi - zone) return Math.pow(clamp((v - hi + zone) / zone, 0, 1), 2);
        return 0;
      };
      const x = motion.px > a.x + a.w ? 0 : lean(motion.px, a.x, a.x + a.w);
      const y = motion.px > a.x + a.w ? 0 : lean(motion.py, a.y, a.y + a.h);
      if (!x && !y) {
        motion.edgeSince = 0;
        return null;
      }
      if (!motion.edgeSince) motion.edgeSince = now;
      // A short pause first, so passing through the edge on the way somewhere does nothing.
      const ramp = clamp((now - motion.edgeSince - 280) / 500, 0, 1);
      return { x: x * 0.55 * ramp, y: y * 0.55 * ramp, waiting: ramp === 0 };
    }

    function frame(now) {
      motion.raf = 0;
      if (!state.cam) return;
      const dt = clamp(now - motion.last, 1, 48);
      motion.last = now;
      let cam = Object.assign({}, state.cam);
      let busy = false;
      let zoomed = false;
      let push = null;

      if (motion.flight) {
        const f = motion.flight;
        const t = Math.min(1, (now - f.start) / f.ms);
        const e = ease(t);
        cam = {
          x: mix(f.from.x, f.to.x, e),
          y: mix(f.from.y, f.to.y, e),
          s: Math.exp(mix(Math.log(f.from.s), Math.log(f.to.s), e)),
          fx: mix(f.from.fx, f.to.fx, e),
          fy: mix(f.from.fy, f.to.fy, e),
        };
        if (t < 1) busy = true;
        else motion.flight = null;
      } else {
        // A drag moves the sky exactly with the pointer.
        if (motion.dx || motion.dy) {
          cam.x -= motion.dx / cam.s;
          cam.y -= motion.dy / cam.s;
          motion.dx = motion.dy = 0;
        }

        // Two fingers zoom about the point between them, and the map follows that point.
        if (pinch && pinch.live) {
          const lim = limits();
          const s1 = clamp((pinch.s * pinch.dist) / pinch.d, lim.min, lim.max);
          const wx = cam.x + (pinch.ox - cam.fx) / cam.s;
          const wy = cam.y + (pinch.oy - cam.fy) / cam.s;
          cam.s = s1;
          cam.x = wx - (pinch.mx - cam.fx) / s1;
          cam.y = wy - (pinch.my - cam.fy) / s1;
          pinch.ox = pinch.mx;
          pinch.oy = pinch.my;
          pinch.live = false;
          zoomed = true;
        }

        // Wheel and button zoom ease toward their goal about the point that was chosen.
        if (motion.goal) {
          const s0 = cam.s;
          let s1 = reduceMotion.matches ? motion.goal : s0 + (motion.goal - s0) * (1 - Math.exp(-dt / 90));
          if (Math.abs(motion.goal - s1) / motion.goal < 0.003) {
            s1 = motion.goal;
            motion.goal = 0;
          } else busy = true;
          const wx = cam.x + (motion.ax - cam.fx) / s0;
          const wy = cam.y + (motion.ay - cam.fy) / s0;
          cam.s = s1;
          cam.x = wx - (motion.ax - cam.fx) / s1;
          cam.y = wy - (motion.ay - cam.fy) / s1;
          zoomed = true;
        }

        if (!motion.drag && (motion.vx || motion.vy)) {
          cam.x -= (motion.vx * dt) / cam.s;
          cam.y -= (motion.vy * dt) / cam.s;
          const decay = Math.exp(-dt / 320);
          motion.vx *= decay;
          motion.vy *= decay;
          if (Math.hypot(motion.vx, motion.vy) < 0.01) motion.vx = motion.vy = 0;
          else busy = true;
        }

        // After zooming out of a moment or a path, the view eases to that level's framing: the
        // whole path, or the whole sky. It drifts there while the visitor's zoom carries on, then
        // finishes zooming out to it, never in, so it ends framed rather than stopped partway.
        if (motion.home && !motion.drag && !pinch) {
          const T = motion.home;
          const k = 1 - Math.exp(-dt / 380);
          cam.x += (T.x - cam.x) * k;
          cam.y += (T.y - cam.y) * k;
          cam.fx += (T.fx - cam.fx) * k;
          cam.fy += (T.fy - cam.fy) * k;
          if (!motion.goal && cam.s > T.s) {
            cam.s = Math.exp(Math.log(cam.s) + (Math.log(T.s) - Math.log(cam.s)) * k);
            if (cam.s / T.s < 1.002) cam.s = T.s;
          }
          const left = Math.hypot(T.x - cam.x, T.y - cam.y) * cam.s + Math.abs(T.fx - cam.fx) + Math.abs(T.fy - cam.fy);
          if (left < 0.5 && (motion.goal || cam.s <= T.s)) {
            if (!motion.goal) Object.assign(cam, { x: T.x, y: T.y, fx: T.fx, fy: T.fy });
            motion.home = null;
          } else busy = true;
        }

        push = edgePush(now);
        if (push) {
          cam.x += (push.x * dt) / cam.s;
          cam.y += (push.y * dt) / cam.s;
        }

        const free = { x: cam.x, y: cam.y };
        bound(cam);
        if (cam.x !== free.x) motion.vx = 0;
        if (cam.y !== free.y) motion.vy = 0;
      }

      const was = state.cam;
      const moved = cam.x !== was.x || cam.y !== was.y || cam.s !== was.s || cam.fx !== was.fx || cam.fy !== was.fy;
      if (push && (push.waiting || moved)) busy = true;
      if (moved) {
        apply(cam);
        motion.movedAt = now;
        motion.settled = false;
      }
      if (zoomed) checkLevel();

      const gliding = Boolean(motion.flight || motion.drag || pinch || motion.goal || motion.home || motion.vx || motion.vy);
      setMoving(gliding);
      if (moved && !motion.flight && now - motion.guardAt > 100) {
        motion.guardAt = now;
        guardLabels(cam);
      }
      if (!motion.settled && !gliding && now - motion.movedAt >= 160) rest();
      const waiting = !motion.settled && !motion.drag && !pinch;
      if (!motion.raf && (busy || waiting)) motion.raf = requestAnimationFrame(frame);
    }

    // Zoom thresholds between levels, with a gap between them so a level never flickers.
    function thresholds(id) {
      const home = state.home.s;
      const s2 = camFor(2, id).s;
      const span = Math.max(s2 - home, home * 0.3);
      return { up: Math.max(home + span * 0.7, s2 * 0.85), down: Math.max(home + span * 0.36, s2 * 0.66) };
    }

    function nearestPath(cam) {
      const a = mapArea();
      const wx = cam.x + (a.x + a.w / 2 - cam.fx) / cam.s;
      const wy = cam.y + (a.y + a.h / 2 - cam.fy) / cam.s;
      let best = null;
      model.forEach((m) =>
        m.stars.forEach((star) => {
          const d = Math.hypot(star.x - wx, star.y - wy);
          if (!best || d < best.d) best = { d, id: m.id };
        })
      );
      return best && best.d < 280 ? best.id : null;
    }

    // Zooming moves between levels; the camera itself stays with the visitor's zoom.
    function checkLevel() {
      if (!state.cam) return;
      const s = state.cam.s;
      if (state.level > 1) {
        const t = thresholds(state.id);
        if (state.level === 3) {
          // Out of a moment, always to its path first, never straight past it to the overview.
          const s3 = camFor(3, state.id, state.index).s;
          const out = Math.min(Math.max(Math.min(s3 * 0.75, camFor(2, state.id).s * 0.97), t.down * 1.08), s3 * 0.95);
          if (s < out && s >= t.down) {
            go(2, state.id, -1, { fly: false });
            motion.home = camFor(2, state.id);
            return;
          }
        }
        if (s < t.down) {
          go(1, null, -1, { fly: false });
          motion.home = Object.assign({}, state.home);
        }
        return;
      }
      const id = nearestPath(state.cam);
      if (id && s > thresholds(id).up) go(2, id, -1, { fly: false });
    }

    const spot = (event) => {
      const r = view.getBoundingClientRect();
      return { x: event.clientX - r.left, y: event.clientY - r.top };
    };

    // Input only records what the visitor did; frame() moves the camera.
    view.addEventListener("pointerdown", (event) => {
      if (!state.cam || (event.pointerType === "mouse" && event.button !== 0)) return;
      const p = spot(event);
      pointers.set(event.pointerId, p);
      state.engaged = true;
      if (pointers.size === 2) {
        const [a, b] = [...pointers.values()];
        const d = Math.hypot(a.x - b.x, a.y - b.y) || 1;
        const mx = (a.x + b.x) / 2;
        const my = (a.y + b.y) / 2;
        takeOver();
        halt();
        pinch = { d, s: state.cam.s, dist: d, mx, my, ox: mx, oy: my, live: false };
        press = null;
        motion.drag = false;
        view.classList.remove("is-dragging");
        setMoving(true);
        pointers.forEach((_, id) => {
          try { view.setPointerCapture(id); } catch (error) { /* the pointer is already gone */ }
        });
        return;
      }
      // Touching the map while it coasts stops it there.
      motion.vx = motion.vy = 0;
      // On a phone, one finger on the overview still scrolls the page.
      if (event.pointerType === "touch" && state.level === 1) return;
      press = { id: event.pointerId, x: p.x, y: p.y, lx: p.x, ly: p.y, lt: event.timeStamp, vx: 0, vy: 0, dragging: false };
    });

    view.addEventListener("pointermove", (event) => {
      const p = spot(event);
      if (event.pointerType === "mouse") {
        motion.px = p.x;
        motion.py = p.y;
        motion.inside = true;
      }
      if (pointers.has(event.pointerId)) pointers.set(event.pointerId, p);

      if (pinch && pointers.size >= 2) {
        const [a, b] = [...pointers.values()];
        pinch.mx = (a.x + b.x) / 2;
        pinch.my = (a.y + b.y) / 2;
        pinch.dist = Math.hypot(a.x - b.x, a.y - b.y) || 1;
        pinch.live = true;
        wake();
        return;
      }

      if (press && event.pointerId === press.id) {
        if (!press.dragging) {
          if (Math.hypot(p.x - press.x, p.y - press.y) < 6) return;
          press.dragging = true;
          motion.drag = true;
          takeOver();
          halt();
          setMoving(true);
          view.classList.add("is-dragging");
          try { view.setPointerCapture(event.pointerId); } catch (error) { /* the pointer is already gone */ }
        }
        const dx = p.x - press.lx;
        const dy = p.y - press.ly;
        const dt = Math.max(1, event.timeStamp - press.lt);
        press.vx = 0.7 * (dx / dt) + 0.3 * press.vx;
        press.vy = 0.7 * (dy / dt) + 0.3 * press.vy;
        press.lx = p.x;
        press.ly = p.y;
        press.lt = event.timeStamp;
        motion.dx += dx;
        motion.dy += dy;
        wake();
        return;
      }

      if (event.pointerType === "mouse") wake();
    });

    function release(event) {
      pointers.delete(event.pointerId);
      if (pinch) {
        if (pointers.size < 2) {
          pinch = null;
          press = null;
          swallow = true;
          setTimeout(() => (swallow = false), 0);
          checkLevel();
          motion.settled = false;
          wake();
        }
        return;
      }
      if (!press || event.pointerId !== press.id) return;
      if (press.dragging) {
        // A drag is never a click on whatever it ended over.
        swallow = true;
        setTimeout(() => (swallow = false), 0);
        view.classList.remove("is-dragging");
        motion.drag = false;
        if (!reduceMotion.matches && event.type === "pointerup" && event.timeStamp - press.lt < 90) {
          motion.vx = clamp(press.vx, -3, 3);
          motion.vy = clamp(press.vy, -3, 3);
        }
        motion.settled = false;
        wake();
      }
      press = null;
      motion.drag = false;
    }
    view.addEventListener("pointerup", release);
    view.addEventListener("pointercancel", release);
    view.addEventListener("click", (event) => {
      if (!swallow) return;
      event.stopPropagation();
      event.preventDefault();
      swallow = false;
    }, true);

    view.addEventListener("pointerleave", (event) => {
      if (event.pointerType !== "mouse") return;
      motion.inside = false;
      motion.edgeSince = 0;
      if (state.level === 1) state.engaged = false;
    });

    // The wheel zooms only once someone is clearly using the map, never while they scroll past
    // it. Each wheel gesture (events less than WHEEL_GAP apart, trackpad momentum included) is
    // decided once, when it begins: one that is zooming the map stays with the map to its end,
    // so the page never starts scrolling partway through a zoom.
    const WHEEL_GAP = 240;
    const wheel = { last: 0, map: false };
    view.addEventListener("wheel", (event) => {
      if (!state.cam) return;
      const now = performance.now();
      const pinching = event.ctrlKey; // a trackpad pinch arrives as a wheel event with Ctrl held
      if (pinching) event.preventDefault();
      if (pinching && gesture) return; // Safari already reported this pinch as a gesture
      const fresh = now - wheel.last > WHEEL_GAP;
      wheel.last = now;
      if (fresh) wheel.map = pinching || ((state.level > 1 || state.engaged) && now - lastPageScroll >= 450);
      else if (pinching) wheel.map = true;
      if (!wheel.map) return;
      const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? 400 : 1;
      const dy = clamp(event.deltaY * unit, -160, 160);
      if (!dy) {
        event.preventDefault();
        return;
      }
      const factor = Math.exp(-dy * (pinching ? 0.01 : 0.0022));
      // All the way out on the overview, a new gesture scrolls the page on.
      if (factor < 1 && state.level === 1 && (motion.goal || state.cam.s) <= limits().min * 1.001) {
        if (fresh && !pinching) {
          wheel.map = false;
          return;
        }
        event.preventDefault();
        return;
      }
      event.preventDefault();
      const p = spot(event);
      zoomBy(factor, p.x, p.y);
    }, { passive: false });

    // Safari reports a trackpad pinch as gesture events rather than Ctrl-wheel; without these it
    // would zoom the whole page. On touch screens the two pointers already drive the pinch.
    let gesture = null;
    view.addEventListener("gesturestart", (event) => {
      event.preventDefault();
      if (!state.cam || pointers.size) return;
      gesture = { scale: event.scale || 1 };
      wheel.last = performance.now();
      wheel.map = true;
    });
    view.addEventListener("gesturechange", (event) => {
      event.preventDefault();
      if (!gesture || !state.cam || pointers.size) return;
      const factor = (event.scale || 1) / gesture.scale;
      gesture.scale = event.scale || 1;
      wheel.last = performance.now();
      if (!(factor > 0) || Math.abs(factor - 1) < 1e-4) return;
      const p = spot(event);
      zoomBy(factor, p.x, p.y);
    });
    view.addEventListener("gestureend", (event) => {
      event.preventDefault();
      gesture = null;
    });

    // Rest the decorative animation whenever the map is off screen.
    if ("IntersectionObserver" in window) {
      new IntersectionObserver((entries) => {
        state.visible = entries[0].isIntersecting;
        mount.classList.toggle("is-asleep", !state.visible);
        if (!state.visible && state.cam) {
          // A flight finishes at once rather than leaving the camera partway.
          if (motion.flight) apply(motion.flight.to);
          halt();
          if (!motion.settled) rest();
        }
      }).observe(view);
    }

    /* -- Size: rebuild when the shape of the view changes; otherwise keep the visitor's place -- */

    let pending = 0;
    function relayout() {
      pending = 0;
      const box = view.getBoundingClientRect();
      if (box.width < 10 || box.height < 10) return;
      const before = dims;
      dims = { W: box.width, H: box.height };
      const q = clamp(dims.W / dims.H / 1.6, 0.5, 1);
      let rebuilt = false;
      if (!model.length || Math.abs(q - state.q) > 0.02) {
        state.q = q;
        computeModel();
        buildSky();
        buildOverlay();
        sync();
        rebuilt = true;
      }
      state.home = camFor(1);
      painted.s = 0;
      sharpen();
      const explored = !rebuilt && state.cam && !motion.flight && stage.classList.contains("is-explored");
      let target = camFor(state.level, state.id, state.index);
      if (explored) {
        // The same stars stay under the same part of the view.
        const c = state.cam;
        target = { x: c.x, y: c.y, s: c.s, fx: (c.fx * dims.W) / before.W, fy: (c.fy * dims.H) / before.H };
      } else if (motion.flight) target = motion.flight.to;
      halt();
      setFrame(state.level, state.id, state.index);
      if (explored) bound(target);
      placeLabels(target);
      apply(target);
      motion.settled = true;
      setMoving(false);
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
