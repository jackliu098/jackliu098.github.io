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
        const image = el("img", { src: local(item.image), width: 880, height: 495, decoding: "async" });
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
      if (item.link) body.appendChild(el("p", { class: "row-link" }, [anchor(item.link.href, item.link.label, "text-link")]));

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

  // How far a star in a single path may sit above or below the middle of its row,
  // as a percentage of the row's height. Matches --amp in css/styles.css.
  const AMP = 18;

  // Two layouts for the overview: wide screens and a taller, simpler one for phones.
  // Each path leaves the shared center along a curve: center, two control points, far end.
  const MAPS = {
    wide: {
      w: 1000,
      h: 650,
      c: { x: 500, y: 290 },
      curves: {
        academics: [{ x: 360, y: 170 }, { x: 210, y: 280 }, { x: 70, y: 130 }],
        career: [{ x: 640, y: 170 }, { x: 790, y: 280 }, { x: 930, y: 130 }],
        faith: [{ x: 400, y: 450 }, { x: 640, y: 520 }, { x: 520, y: 625 }],
      },
      labels: {
        academics: { x: 60, y: 96, anchor: "start" },
        career: { x: 940, y: 96, anchor: "end" },
        faith: { x: 552, y: 636, anchor: "start" },
      },
      jitter: 22,
    },
    narrow: {
      w: 600,
      h: 800,
      c: { x: 300, y: 370 },
      curves: {
        academics: [{ x: 220, y: 250 }, { x: 100, y: 300 }, { x: 70, y: 90 }],
        career: [{ x: 380, y: 250 }, { x: 500, y: 300 }, { x: 530, y: 90 }],
        faith: [{ x: 200, y: 560 }, { x: 420, y: 640 }, { x: 310, y: 765 }],
      },
      labels: {
        academics: { x: 40, y: 52, anchor: "start" },
        career: { x: 560, y: 52, anchor: "end" },
        faith: { x: 344, y: 786, anchor: "start" },
      },
      jitter: 18,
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
    const narrow = window.matchMedia("(max-width: 759px)");      // the overview map
    const pathNarrow = window.matchMedia("(max-width: 959px)");  // a single path runs top to bottom
    const state = { path: null, index: 0 };

    const centerPath = paths.find((path) => path.milestones.some((m) => m.center));
    const centerIndex = centerPath ? centerPath.milestones.findIndex((m) => m.center) : -1;

    /* -- Overview: the map, a caption, and one button per path -- */

    const mapHolder = el("div", { class: "c-map-holder" });

    function light(id) {
      const map = $(".c-map", mapHolder);
      if (!map) return;
      map.classList.toggle("is-focused", Boolean(id));
      $$(".c-path", map).forEach((group) => group.classList.toggle("is-lit", group.dataset.path === id));
    }

    function buildMap() {
      const spec = narrow.matches ? MAPS.narrow : MAPS.wide;
      const C = spec.c;
      const fallback = Object.keys(spec.curves);
      const rand = seeded(5);
      const point = (p, t) => {
        const u = 1 - t;
        return {
          x: u * u * u * p[0].x + 3 * u * u * t * p[1].x + 3 * u * t * t * p[2].x + t * t * t * p[3].x,
          y: u * u * u * p[0].y + 3 * u * u * t * p[1].y + 3 * u * t * t * p[2].y + t * t * t * p[3].y,
        };
      };

      // A quiet cross of stars around the center; Faith grows out of its foot.
      const arm = spec.w > 700 ? 1 : 1.25;
      const crossPoints = [[0, -48], [0, 74], [-34, -14], [34, -14]].map(([dx, dy]) => ({ x: C.x + dx * arm, y: C.y + dy * arm }));

      const layout = paths.map((path, index) => {
        const key = spec.curves[path.id] ? path.id : fallback[index % fallback.length];
        const start = key === "faith" ? crossPoints[1] : C;
        const curve = [start].concat(spec.curves[key]);
        // The most recent moments sit closest to the center; future ones are left off the map.
        const moments = path.milestones.filter((m) => !m.future && !m.center).reverse();
        const stars = moments.map((m, k) => {
          const t = (start === C ? 0.16 : 0.1) + ((start === C ? 0.84 : 0.9) * k) / Math.max(moments.length - 1, 1);
          const p = point(curve, t);
          return {
            x: p.x + (rand() - 0.5) * spec.jitter,
            y: p.y + (rand() - 0.5) * spec.jitter,
            r: 2.3 + rand() * 1.9,
          };
        });
        return { path, start, stars, label: spec.labels[key] };
      });

      const map = svg("svg", { class: narrow.matches ? "c-map c-map--narrow" : "c-map", viewBox: "0 0 " + spec.w + " " + spec.h, focusable: "false", "aria-hidden": "true" });

      // Faith runs underneath the other two: faint gold threads reach into both.
      const faith = layout.find((item) => item.path.id === "faith");
      const threads = svg("g", { class: "c-threads" });
      if (faith && faith.stars.length) {
        layout.forEach((item) => {
          if (item === faith || !item.stars.length) return;
          [[0, 1], [3, 4]].forEach(([from, to]) => {
            const a = faith.stars[Math.min(from, faith.stars.length - 1)];
            const b = item.stars[Math.min(to, item.stars.length - 1)];
            threads.appendChild(svg("line", { x1: a.x.toFixed(1), y1: a.y.toFixed(1), x2: b.x.toFixed(1), y2: b.y.toFixed(1) }));
          });
        });
      }
      map.appendChild(threads);

      map.appendChild(
        svg("g", { class: "c-cross" }, [
          svg("line", { x1: crossPoints[0].x, y1: crossPoints[0].y, x2: crossPoints[1].x, y2: crossPoints[1].y }),
          svg("line", { x1: crossPoints[2].x, y1: crossPoints[2].y, x2: crossPoints[3].x, y2: crossPoints[3].y }),
        ].concat(crossPoints.map((p) => svg("circle", { cx: p.x, cy: p.y, r: 1.8 }))))
      );

      layout.forEach((item) => {
        const points = [item.start].concat(item.stars).map((p) => p.x.toFixed(1) + "," + p.y.toFixed(1)).join(" ");
        const group = svg("g", { class: "c-path", "data-path": item.path.id }, [
          svg("polyline", { class: "c-lines", points }),
          svg("polyline", { class: "c-hit", points }),
        ]);
        item.stars.forEach((s) => group.appendChild(svg("circle", { class: "c-star", cx: s.x.toFixed(1), cy: s.y.toFixed(1), r: s.r.toFixed(2) })));
        if (item.label) {
          const text = svg("text", { class: "c-label", x: item.label.x, y: item.label.y, "text-anchor": item.label.anchor });
          text.textContent = item.path.name;
          group.appendChild(text);
        }
        group.addEventListener("pointerenter", () => light(item.path.id));
        group.addEventListener("pointerleave", () => light(null));
        group.addEventListener("click", () => open(item.path.id, 0));
        map.appendChild(group);
      });

      const center = svg("g", { class: "c-center" }, [
        svg("circle", { class: "c-halo", cx: C.x, cy: C.y, r: 18 }),
        svg("circle", { class: "c-core", cx: C.x, cy: C.y, r: 5.5 }),
      ]);
      if (centerPath) center.addEventListener("click", () => open(centerPath.id, centerIndex));
      map.appendChild(center);

      mapHolder.textContent = "";
      mapHolder.appendChild(map);
    }

    const caption = el("p", { class: "c-caption" }, [
      centerPath &&
        el("button", { class: "text-btn c-center-btn", type: "button" }, [
          el("span", { class: "c-center-mark", "aria-hidden": "true" }),
          "At the center: " + centerPath.milestones[centerIndex].title,
        ]),
      journey.meeting && el("span", { class: "c-meeting", text: journey.meeting }),
    ]);
    const centerButton = $(".c-center-btn", caption);
    if (centerButton) centerButton.addEventListener("click", () => open(centerPath.id, centerIndex));

    const legend = el("div", { class: "c-legend", role: "group", "aria-label": "Choose a path" });
    paths.forEach((path) => {
      const button = el("button", { class: "c-pick", type: "button", "data-path": path.id }, [
        el("span", { class: "c-pick-name", text: path.name }),
        path.blurb && el("span", { class: "c-pick-blurb", text: path.blurb }),
      ]);
      button.addEventListener("click", () => open(path.id, 0));
      ["pointerenter", "focus"].forEach((type) => button.addEventListener(type, () => light(path.id)));
      ["pointerleave", "blur"].forEach((type) => button.addEventListener(type, () => light(null)));
      legend.appendChild(button);
    });

    const overview = el("div", { class: "c-pane c-pane--overview" }, [mapHolder, caption, legend]);

    /* -- One path: its moments in order, and the selected moment in full -- */

    const back = el("button", { class: "text-btn c-back", type: "button" }, [
      el("span", { "aria-hidden": "true", text: "← " }),
      "All three paths",
    ]);
    const switcher = el("div", { class: "c-switch", role: "group", "aria-label": "Switch path" });
    paths.forEach((path) => {
      const button = el("button", { class: "text-btn c-switch-btn", type: "button", "data-path": path.id, "aria-pressed": "false", text: path.name });
      button.addEventListener("click", () => {
        if (!state.path || state.path.id !== path.id) open(path.id, 0);
      });
      switcher.appendChild(button);
    });
    const title = el("h3", { class: "c-title", tabindex: "-1" });
    const blurb = el("p", { class: "c-blurb" });
    const hint = el("p", { class: "sr-only", text: "Use the arrow keys to move between moments." });
    const line = el("ol", { class: "c-line" });
    const detail = el("div", { class: "c-detail", "aria-live": "polite" });
    const pathPane = el("div", { class: "c-pane c-pane--path" }, [
      el("div", { class: "c-path-head" }, [back, switcher]),
      title,
      blurb,
      hint,
      line,
      detail,
    ]);

    const track = el("div", { class: "c-track" }, [overview, pathPane]);
    const stage = el("div", { class: "c-stage" }, [track]);
    mount.appendChild(stage);
    pathPane.inert = true;

    function fitHeight() {
      const active = stage.classList.contains("is-path") ? pathPane : overview;
      stage.style.height = active.offsetHeight + "px";
    }

    function afterSlide(callback) {
      if (reduceMotion.matches) {
        callback();
        return;
      }
      let done = false;
      const finish = () => {
        if (done) return;
        done = true;
        track.removeEventListener("transitionend", onEnd);
        callback();
      };
      const onEnd = (event) => {
        if (event.target === track && event.propertyName === "transform") finish();
      };
      track.addEventListener("transitionend", onEnd);
      setTimeout(finish, 1000);
    }

    function placeDetail() {
      if (pathNarrow.matches) {
        const item = line.children[state.index];
        if (item && detail.parentElement !== item) item.appendChild(detail);
      } else if (detail.parentElement !== pathPane) {
        pathPane.appendChild(detail);
      }
    }

    function fillDetail(moment, index, total) {
      detail.textContent = "";
      const main = el("div", { class: "c-detail-main" });
      main.appendChild(el("p", { class: "c-detail-when", text: moment.future ? moment.when + " · Still ahead" : moment.when }));
      main.appendChild(el("h4", { class: "c-detail-title", text: moment.title }));
      paragraphs(moment.text).forEach((paragraph) => main.appendChild(el("p", { class: "c-detail-text", text: paragraph })));
      const momentLinks = (hasItems(moment.links) ? moment.links : [moment.link]).filter((link) => link && link.href);
      if (momentLinks.length) {
        main.appendChild(
          el(
            "p",
            { class: "c-detail-link" },
            momentLinks.map((link) => {
              const a = anchor(link.href, link.label, "text-link");
              if (link.video) a.dataset.videoOpen = link.video;
              return a;
            })
          )
        );
      }

      const previous = el("button", { class: "text-btn", type: "button", disabled: index === 0 }, [el("span", { "aria-hidden": "true", text: "← " }), "Previous"]);
      const next = el("button", { class: "text-btn", type: "button", disabled: index === total - 1 }, ["Next", el("span", { "aria-hidden": "true", text: " →" })]);
      previous.addEventListener("click", () => select(state.index - 1, true));
      next.addEventListener("click", () => select(state.index + 1, true));
      const steps = el("div", { class: "c-steps" }, [previous, next]);
      detail.appendChild(main);

      // A photo or a verse sits beside the text on wide screens.
      const verse = moment.verse && moment.verse.text ? moment.verse : null;
      detail.classList.toggle("has-aside", Boolean(moment.image || verse));
      if (moment.image || verse) {
        const aside = el("div", { class: "c-detail-aside" });
        if (moment.image) {
          const image = el("img", { class: "c-detail-image", src: local(moment.image), loading: "lazy", decoding: "async" });
          image.alt = moment.imageAlt || "";
          image.addEventListener("load", fitHeight);
          aside.appendChild(image);
        }
        if (verse) {
          aside.appendChild(
            el("figure", { class: "verse c-detail-verse" }, [
              el("blockquote", {}, [el("p", { text: "“" + verse.text + "”" })]),
              verse.ref && el("figcaption", { text: verse.ref }),
            ])
          );
        }
        detail.appendChild(aside);
      }
      detail.appendChild(steps);
    }

    function select(index, focus) {
      const moments = state.path.milestones;
      state.index = Math.max(0, Math.min(moments.length - 1, index));
      $$(".c-moment", line).forEach((item, k) => {
        const on = k === state.index;
        const button = $(".c-star-btn", item);
        item.classList.toggle("is-selected", on);
        button.setAttribute("aria-current", on ? "step" : "false");
        button.tabIndex = on ? 0 : -1;
      });
      fillDetail(moments[state.index], state.index, moments.length);
      placeDetail();
      if (focus) $$(".c-star-btn", line)[state.index].focus({ preventScroll: !pathNarrow.matches });
      fitHeight();
    }

    function onKey(event) {
      const steps = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 };
      if (event.key in steps) {
        event.preventDefault();
        select(state.index + steps[event.key], true);
      } else if (event.key === "Home") {
        event.preventDefault();
        select(0, true);
      } else if (event.key === "End") {
        event.preventDefault();
        select(state.path.milestones.length - 1, true);
      }
    }

    // Where each star sits: dy above or below the middle (-1 to 1), dx a little left or
    // right of its column's center, and how bright it is. The whole path drifts up and
    // down, and within that drift stars labelled above sit higher than their neighbors
    // and stars labelled below sit lower, so a line never runs through a label.
    function constellationShape(path, count) {
      const rand = seeded(31 + paths.indexOf(path) * 97);
      let drift = 0;
      return Array.from({ length: count }, (_, i) => {
        drift = Math.max(-0.5, Math.min(0.5, drift + (rand() - 0.5) * 0.36));
        const lift = (i % 2 === 0 ? -1 : 1) * (0.2 + rand() * 0.38);
        const edge = i === 0 || i === count - 1;
        return {
          dy: Math.max(-1, Math.min(1, drift + lift)),
          dx: edge ? 0 : (rand() - 0.5) * 0.34,
          size: 0.8 + rand() * 0.45,
        };
      });
    }

    // The line from one star to the next: across the row on wide screens, down the list on phones.
    // Lines into moments still ahead are dashed.
    function segments(from, to, ahead) {
      const cls = ahead ? " is-ahead" : "";
      const across = svg("svg", { class: "c-seg c-seg--across" + cls, viewBox: "0 0 100 100", preserveAspectRatio: "none", focusable: "false", "aria-hidden": "true" }, [
        svg("line", {
          x1: (from.dx * 100).toFixed(2),
          y1: (50 + from.dy * AMP).toFixed(2),
          x2: (100 + to.dx * 100).toFixed(2),
          y2: (50 + to.dy * AMP).toFixed(2),
        }),
      ]);
      const down = svg("svg", { class: "c-seg c-seg--down" + cls, viewBox: "0 0 28 100", preserveAspectRatio: "none", focusable: "false", "aria-hidden": "true" }, [
        svg("line", { x1: (14 + from.dy * 8).toFixed(2), y1: 0, x2: (14 + to.dy * 8).toFixed(2), y2: 100 }),
      ]);
      return el("span", { class: "c-segs", "aria-hidden": "true" }, [across, down]);
    }

    function drawPath(path, index) {
      state.path = path;
      pathPane.dataset.path = path.id;
      title.textContent = path.name;
      blurb.textContent = path.blurb || "";
      $$(".c-switch-btn", switcher).forEach((button) => button.setAttribute("aria-pressed", String(button.dataset.path === path.id)));

      line.textContent = "";
      const firstFuture = path.milestones.findIndex((m) => m.future);
      const shape = constellationShape(path, path.milestones.length);
      path.milestones.forEach((moment, i) => {
        const item = el("li", {
          class: "c-moment" + (moment.future ? " is-future" : "") + (moment.center ? " is-center" : ""),
        });
        if (moment.future && firstFuture >= 0) item.style.setProperty("--fade", String(Math.max(0.3, 0.62 - (i - firstFuture) * 0.16)));
        item.style.setProperty("--dy", shape[i].dy.toFixed(3));
        item.style.setProperty("--dx", shape[i].dx.toFixed(3));
        item.style.setProperty("--s", shape[i].size.toFixed(2));
        if (i < path.milestones.length - 1) item.appendChild(segments(shape[i], shape[i + 1], path.milestones[i + 1].future));
        const button = el(
          "button",
          {
            class: "c-star-btn",
            type: "button",
            "aria-label": moment.title + ", " + moment.when + (moment.future ? ", still ahead" : ""),
          },
          [
            el("span", { class: "c-dot", "aria-hidden": "true" }),
            el("span", { class: "c-label-text", "aria-hidden": "true" }, [
              el("span", { class: "c-when", text: moment.when }),
              el("span", { class: "c-name", text: moment.title }),
            ]),
          ]
        );
        button.addEventListener("click", () => select(i, false));
        button.addEventListener("keydown", onKey);
        item.appendChild(button);
        line.appendChild(item);
      });
      select(index, false);
    }

    function open(id, index) {
      const path = paths.find((p) => p.id === id);
      if (!path) return;
      const wasOpen = stage.classList.contains("is-path");
      drawPath(path, index || 0);
      light(null);
      if (wasOpen) return;
      stage.classList.add("is-path");
      overview.inert = true;
      pathPane.inert = false;
      fitHeight();
      afterSlide(() => title.focus({ preventScroll: true }));
    }

    function close() {
      const id = state.path ? state.path.id : null;
      stage.classList.remove("is-path");
      pathPane.inert = true;
      overview.inert = false;
      fitHeight();
      const pick = id ? $('.c-pick[data-path="' + id + '"]', legend) : null;
      afterSlide(() => pick && pick.focus({ preventScroll: true }));
    }

    back.addEventListener("click", close);
    pathPane.addEventListener("keydown", (event) => {
      if (event.key === "Escape") {
        event.preventDefault();
        close();
      }
    });

    buildMap();
    const onLayoutChange = () => {
      buildMap();
      if (state.path) placeDetail();
      fitHeight();
    };
    if (narrow.addEventListener) {
      narrow.addEventListener("change", onLayoutChange);
      pathNarrow.addEventListener("change", onLayoutChange);
    }
    if ("ResizeObserver" in window) {
      const observer = new ResizeObserver(() => fitHeight());
      observer.observe(overview);
      observer.observe(pathPane);
    } else {
      window.addEventListener("resize", fitHeight);
    }
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitHeight);
    fitHeight();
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
