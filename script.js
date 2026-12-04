/* =========================================================
   Atlas of HTML: interactive features
   ========================================================= */
(() => {
  "use strict";

  /* ---------- helpers ---------- */
  const $  = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const root = document.documentElement;
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

  const store = {
    get(k, d) { try { return localStorage.getItem(k) ?? d; } catch { return d; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch { /* ignore */ } }
  };

  function el(tag, props = {}, ...kids) {
    const n = document.createElement(tag);
    for (const [k, v] of Object.entries(props)) {
      if (k in n) n[k] = v; else n.setAttribute(k, v);
    }
    n.append(...kids);
    return n;
  }

  async function copyText(text) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      const t = el("textarea", { value: text });
      t.style.cssText = "position:fixed;opacity:0";
      document.body.append(t);
      t.select();
      let ok = false;
      try { ok = document.execCommand("copy"); } catch { /* ignore */ }
      t.remove();
      return ok;
    }
  }

  /* ---------- toasts ---------- */
  const toastBox = el("div", { className: "toasts", "aria-live": "polite" });
  document.body.append(toastBox);

  function toast(msg) {
    const t = el("div", { className: "toast", textContent: msg });
    toastBox.append(t);
    requestAnimationFrame(() => t.classList.add("show"));
    setTimeout(() => {
      t.classList.remove("show");
      setTimeout(() => t.remove(), 350);
    }, 2400);
  }

  /* ---------- confetti ---------- */
  function confetti() {
    if (reduceMotion) return;
    const c = el("canvas", { className: "confetti" });
    document.body.append(c);
    c.width = innerWidth;
    c.height = innerHeight;
    const ctx = c.getContext("2d");
    const colors = ["#f59e0b", "#4f46e5", "#db2777", "#22d3ee", "#4ade80"];
    const bits = Array.from({ length: 140 }, () => ({
      x: Math.random() * c.width,
      y: -20 - Math.random() * c.height * 0.5,
      r: 4 + Math.random() * 5,
      vx: -2 + Math.random() * 4,
      vy: 2 + Math.random() * 4,
      rot: Math.random() * 6,
      col: colors[(Math.random() * colors.length) | 0]
    }));
    let frame = 0;
    (function tick() {
      ctx.clearRect(0, 0, c.width, c.height);
      for (const p of bits) {
        p.x += p.vx; p.y += p.vy; p.rot += 0.1;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.col;
        ctx.fillRect(-p.r, -p.r / 2, p.r * 2, p.r);
        ctx.restore();
      }
      if (++frame < 240) requestAnimationFrame(tick); else c.remove();
    })();
  }

  /* =========================================================
     1. Extra sections: playground + quiz (built by JS)
     ========================================================= */
  const main = $("main");
  const navList = $("nav ol");
  const refItem = navList.lastElementChild;

  function addSection(id, title, navLabel) {
    const sec = el("section", { id });
    sec.append(el("h2", { textContent: title }));
    main.append(sec);
    navList.insertBefore(
      el("li", {}, el("a", { href: `#${id}`, textContent: navLabel })),
      refItem
    );
    return sec;
  }

  /* ----- playground ----- */
  const playSec = addSection("playground", "15) Try it yourself", "Playground");
  const starter =
`<h1>Hello, Atlas!</h1>
<p>This is <b>bold</b> and <i>italic</i> text.</p>
<ul>
  <li>Edit this code</li>
  <li>The preview updates live</li>
</ul>`;
  const snippets = {
    "Heading": "\n<h2>New heading</h2>",
    "List": "\n<ol>\n  <li>One</li>\n  <li>Two</li>\n</ol>",
    "Table": "\n<table border=\"1\">\n  <tr><th>Name</th><th>Age</th></tr>\n  <tr><td>Abraham</td><td>20</td></tr>\n</table>",
    "Button": "\n<button>Click me</button>",
    "Link": "\n<a href=\"https://developer.mozilla.org/\">MDN</a>"
  };

  const playIntro = el("p", { textContent: "Type HTML on the left and see the result on the right. Use the buttons to insert example tags." });
  const code = el("textarea", { id: "play-code", value: starter, spellcheck: false });
  code.setAttribute("aria-label", "HTML code");
  const preview = el("iframe", { title: "Live preview" });
  preview.setAttribute("sandbox", "");
  const playGrid = el("div", { className: "play" }, code, preview);
  const playActions = el("div", { className: "play-actions" });

  const renderPlay = () => {
    preview.srcdoc = `<body style="font-family:sans-serif;padding:8px">${code.value}</body>`;
  };
  Object.entries(snippets).forEach(([label, text]) => {
    playActions.append(el("button", {
      type: "button",
      textContent: `+ ${label}`,
      onclick: () => { code.value += text; renderPlay(); }
    }));
  });
  playActions.append(el("button", {
    type: "button",
    textContent: "Reset",
    onclick: () => { code.value = starter; renderPlay(); toast("Playground reset"); }
  }));
  code.addEventListener("input", renderPlay);
  playSec.append(playIntro, playGrid, playActions);
  renderPlay();

  /* ----- quiz ----- */
  const quizSec = addSection("quiz", "16) Quiz time", "Quiz");
  const quizData = [
    { q: "Which tag makes the biggest heading?", a: ["<h6>", "<h1>", "<head>", "<header>"], c: 1 },
    { q: "Which attribute describes an image in words?", a: ["src", "title", "alt", "href"], c: 2 },
    { q: "Which tag creates a numbered list?", a: ["<ul>", "<ol>", "<dl>", "<li>"], c: 1 },
    { q: "Which tag creates a link?", a: ["<link>", "<a>", "<href>", "<nav>"], c: 1 },
    { q: "What does colspan do?", a: ["Joins columns", "Splits rows", "Colors a column", "Sorts a table"], c: 0 },
    { q: "Which tag holds the main content of the page?", a: ["<section>", "<aside>", "<main>", "<footer>"], c: 2 }
  ];
  const quizBox = el("div", { className: "quiz", "aria-live": "polite" });
  quizSec.append(quizBox);
  let qi = 0, score = 0;

  function renderQuiz() {
    quizBox.replaceChildren();

    if (qi >= quizData.length) {
      const best = Math.max(+store.get("atlas-quiz-best", 0), score);
      store.set("atlas-quiz-best", best);
      quizBox.append(
        el("p", { className: "quiz-score", textContent: `You scored ${score} / ${quizData.length}` }),
        el("p", { textContent: `Best score on this device: ${best}` }),
        el("button", { type: "button", textContent: "Try again", onclick: () => { qi = 0; score = 0; renderQuiz(); } })
      );
      if (score === quizData.length) { confetti(); toast("Perfect score! 🎉"); }
      return;
    }

    const d = quizData[qi];
    const fill = el("span");
    fill.style.width = `${(qi / quizData.length) * 100}%`;
    const opts = el("div", { className: "quiz-opts" });

    d.a.forEach((txt, idx) => {
      const b = el("button", { type: "button", className: "quiz-opt", textContent: txt });
      b.addEventListener("click", () => {
        const ok = idx === d.c;
        if (ok) score++;
        [...opts.children].forEach((o, i) => {
          o.disabled = true;
          if (i === d.c) o.classList.add("correct");
        });
        if (!ok) b.classList.add("wrong");
        const next = el("button", {
          type: "button",
          textContent: qi === quizData.length - 1 ? "See result" : "Next →",
          onclick: () => { qi++; renderQuiz(); }
        });
        quizBox.append(el("p", { className: "quiz-fb", textContent: ok ? "✅ Correct!" : "❌ Not quite." }), next);
        next.focus();
      });
      opts.append(b);
    });

    quizBox.append(
      el("p", { className: "quiz-meta", textContent: `Question ${qi + 1} of ${quizData.length}` }),
      el("div", { className: "quiz-bar" }, fill),
      el("h3", { textContent: d.q }),
      opts
    );
  }
  renderQuiz();

  /* =========================================================
     2. Theme switcher + floating buttons
     ========================================================= */
  const modes = ["auto", "light", "dark"];
  const icons = { auto: "🖥️", light: "☀️", dark: "🌙" };
  let mode = store.get("atlas-theme", "auto");
  if (!modes.includes(mode)) mode = "auto";

  function fab(label, title, fn) {
    return el("button", { type: "button", className: "fab", textContent: label, title, onclick: fn, "aria-label": title });
  }

  function applyTheme() {
    if (mode === "auto") root.removeAttribute("data-theme");
    else root.dataset.theme = mode;
    themeBtn.textContent = icons[mode];
    themeBtn.title = `Theme: ${mode} (press T)`;
  }
  function cycleTheme() {
    mode = modes[(modes.indexOf(mode) + 1) % modes.length];
    store.set("atlas-theme", mode);
    if (mode === "auto") {
      root.style.removeProperty("--primary");   // also clears the colour picker
    }
    applyTheme();
    toast(`Theme: ${mode}`);
  }

  const sections = $$("main > section");

  function setCollapsed(sec, on) {
    if (!sec || !sec.matches("main > section")) return;
    sec.classList.toggle("collapsed", on);
    $(":scope > .sec-toggle", sec)?.setAttribute("aria-expanded", String(!on));
  }
  function toggleAll() {
    const anyOpen = sections.some(s => !s.classList.contains("collapsed"));
    sections.forEach(s => setCollapsed(s, anyOpen));
    toast(anyOpen ? "All chapters collapsed" : "All chapters expanded");
  }

  const themeBtn = fab(icons[mode], "Theme", cycleTheme);
  const foldBtn  = fab("⇕", "Collapse or expand all chapters (press C)", toggleAll);
  const tocBtn   = fab("☰", "Go to contents", () => $("nav").scrollIntoView({ behavior: "smooth" }));
  const topBtn   = fab("↑", "Back to top", () => scrollTo({ top: 0, behavior: "smooth" }));
  topBtn.classList.add("hide-until-scroll");
  document.body.append(el("div", { className: "fab-bar" }, topBtn, tocBtn, foldBtn, themeBtn));
  applyTheme();

  /* =========================================================
     3. Collapsible chapters
     ========================================================= */
  sections.forEach(sec => {
    const btn = el("button", {
      type: "button",
      className: "sec-toggle",
      textContent: "▾",
      title: "Collapse or expand this chapter",
      "aria-label": "Collapse or expand this chapter",
      "aria-expanded": "true"
    });
    btn.addEventListener("click", () => setCollapsed(sec, !sec.classList.contains("collapsed")));
    sec.append(btn);
  });

  function revealHash() {
    const id = decodeURIComponent(location.hash.slice(1));
    if (id) setCollapsed(document.getElementById(id), false);
  }
  addEventListener("hashchange", revealHash);
  revealHash();

  /* =========================================================
     4. Search (filters the contents and dims other chapters)
     ========================================================= */
  const nav = $("nav");
  const search = el("input", {
    type: "search",
    className: "nav-search",
    placeholder: "Search the atlas…  (press /)",
    "aria-label": "Search the atlas"
  });
  const empty = el("p", { className: "nav-empty", textContent: "No chapter matches your search.", hidden: true });
  navList.before(search);
  navList.after(empty);

  function runSearch() {
    const q = search.value.trim().toLowerCase();
    let hits = 0;
    $$("li", navList).forEach(li => {
      const id = $("a", li).getAttribute("href").slice(1);
      const sec = document.getElementById(id);
      const text = (sec ? sec.textContent : li.textContent).toLowerCase();
      const hit = !q || text.includes(q);
      li.hidden = !hit;
      if (hit) hits++;
    });
    sections.forEach(s => s.classList.toggle("dimmed", !!q && !s.textContent.toLowerCase().includes(q)));
    empty.hidden = hits > 0;
  }
  search.addEventListener("input", runSearch);

  /* =========================================================
     5. Scroll spy, progress bar, "now reading" pill
     ========================================================= */
  const navLinks = $$("nav a[href^='#']");
  const linkMap = new Map(navLinks.map(a => [a.getAttribute("href").slice(1), a]));
  navLinks.forEach(a => a.addEventListener("click", () => {
    setCollapsed(document.getElementById(a.hash.slice(1)), false);
  }));

  const pill = el("button", { type: "button", className: "now-reading", hidden: true, title: "Back to contents" });
  pill.addEventListener("click", () => nav.scrollIntoView({ behavior: "smooth" }));
  document.body.append(pill);

  function setActive(id) {
    navLinks.forEach(a => a.classList.remove("active"));
    linkMap.get(id)?.classList.add("active");
    const h = $("h2", document.getElementById(id));
    pill.textContent = h ? `📖 ${h.textContent}` : "";
  }

  const spy = new IntersectionObserver(entries => {
    entries.forEach(e => { if (e.isIntersecting) setActive(e.target.id); });
  }, { rootMargin: "-40% 0px -55% 0px" });
  [...linkMap.keys()].map(id => document.getElementById(id)).filter(Boolean).forEach(s => spy.observe(s));

  // progress bar fallback
  let progress = null;
  if (!CSS.supports("animation-timeline: scroll()")) {
    progress = el("div", { className: "progress-bar" });
    document.body.append(progress);
  }

  let ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      const max = root.scrollHeight - innerHeight;
      if (progress) progress.style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`;
      topBtn.classList.toggle("show", scrollY > 600);
      pill.hidden = !pill.textContent || nav.getBoundingClientRect().bottom > 0;
      ticking = false;
    });
  }
  addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  // reveal-on-scroll fallback
  if (!CSS.supports("animation-timeline: view()") && !reduceMotion) {
    const rio = new IntersectionObserver((es, o) => {
      es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); o.unobserve(e.target); } });
    }, { threshold: 0.08 });
    sections.forEach(s => { s.classList.add("js-reveal"); rio.observe(s); });
  }

  /* =========================================================
     6. Click-to-copy tags
     ========================================================= */
  $$("main code").forEach(c => {
    c.classList.add("copyable");
    c.title = "Click to copy";
    c.addEventListener("click", async () => {
      const ok = await copyText(c.textContent);
      toast(ok ? `Copied: ${c.textContent}` : "Could not copy");
    });
  });

  /* =========================================================
     7. Image lightbox
     ========================================================= */
  let lightbox = null;
  function closeLightbox() { lightbox?.remove(); lightbox = null; }
  function openLightbox(img) {
    closeLightbox();
    lightbox = el("div", { className: "lightbox", onclick: closeLightbox },
      el("img", { src: img.currentSrc || img.src, alt: img.alt }),
      el("p", { textContent: img.alt || "Click anywhere to close" })
    );
    lightbox.setAttribute("role", "dialog");
    document.body.append(lightbox);
  }
  $$("main img").forEach(img => {
    img.classList.add("zoomable");
    img.title = "Click to enlarge";
    img.addEventListener("click", () => openLightbox(img));
  });

  /* =========================================================
     8. Sortable members table
     ========================================================= */
  const table = $("main table");
  if (table) {
    const heads = $$("th", table);
    heads.forEach((th, i) => {
      th.classList.add("sortable");
      th.title = "Click to sort";
      th.addEventListener("click", () => {
        const asc = th.dataset.dir !== "asc";
        const rows = $$("tr", table).slice(1);
        rows.sort((a, b) => {
          const x = a.cells[i].textContent.trim();
          const y = b.cells[i].textContent.trim();
          return (asc ? 1 : -1) * x.localeCompare(y, undefined, { numeric: true });
        });
        rows.forEach(r => r.parentNode.appendChild(r));
        heads.forEach(h => h.removeAttribute("data-dir"));
        th.dataset.dir = asc ? "asc" : "desc";
      });
    });
  }

  /* =========================================================
     9. Live form
     ========================================================= */
  const form = $("form");
  if (form) {
    const nameInput = $("#name", form);
    const msg = $("#msg", form);
    const result = el("div", { className: "form-result", hidden: true });
    form.after(result);

    if (nameInput) { nameInput.required = true; nameInput.minLength = 2; }

    if (msg) {
      const MAX = 200;
      msg.maxLength = MAX;
      const counter = el("small", { className: "counter" });
      msg.after(counter);
      const upd = () => { counter.textContent = `${msg.value.length}/${MAX} characters`; };
      msg.addEventListener("input", upd);
      form.addEventListener("reset", () => setTimeout(upd));
      upd();
    }

    form.addEventListener("submit", e => {
      e.preventDefault();
      if (!form.checkValidity()) { form.reportValidity(); return; }
      const data = new FormData(form);
      const list = el("ul");
      for (const key of new Set(data.keys())) {
        list.append(el("li", { textContent: `${key}: ${data.getAll(key).join(", ") || "(empty)"}` }));
      }
      result.replaceChildren(el("strong", { textContent: "Form data received:" }), list);
      result.hidden = false;
      toast(`Thanks, ${data.get("name")}! 🎉`);
      confetti();
    });
    form.addEventListener("reset", () => { result.hidden = true; toast("Form cleared"); });
  }

  // range sliders show their value
  $$("input[type='range']").forEach(r => {
    const out = el("span", { className: "range-out", textContent: r.value });
    r.after(out);
    r.addEventListener("input", () => { out.textContent = r.value; });
  });

  // colour picker changes the whole page's accent colour
  $$("input[type='color']").forEach(c => {
    c.title = "Pick a colour to restyle the page (double-click to reset)";
    c.addEventListener("input", () => root.style.setProperty("--primary", c.value));
    c.addEventListener("change", () => toast("Accent colour changed"));
    c.addEventListener("dblclick", () => {
      root.style.removeProperty("--primary");
      toast("Accent colour reset");
    });
  });

  /* =========================================================
     10. Animated progress / meter bars
     ========================================================= */
  const meters = $$("progress, meter");
  if (!reduceMotion) {
    const mio = new IntersectionObserver((es, o) => {
      es.forEach(e => {
        if (!e.isIntersecting) return;
        o.unobserve(e.target);
        const m = e.target;
        const target = +m.dataset.target;
        const t0 = performance.now();
        (function step(now) {
          const k = Math.min((now - t0) / 1200, 1);
          m.value = target * (1 - Math.pow(1 - k, 3));
          if (k < 1) requestAnimationFrame(step);
        })(t0);
      });
    }, { threshold: 0.6 });
    meters.forEach(m => { m.dataset.target = m.value; m.value = 0; mio.observe(m); });
  }

  /* =========================================================
     11. Editable paragraph remembers your text
     ========================================================= */
  const editable = $("[contenteditable='true']");
  if (editable) {
    const saved = store.get("atlas-editable");
    if (saved) editable.textContent = saved;
    let timer;
    editable.addEventListener("input", () => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        store.set("atlas-editable", editable.textContent);
        toast("Saved on this device");
      }, 800);
    });
  }

  /* =========================================================
     12. Header: typing effect + confetti easter egg
     ========================================================= */
  const subtitle = $("header p");
  if (subtitle && !reduceMotion) {
    const full = subtitle.textContent;
    subtitle.style.minHeight = `${subtitle.offsetHeight}px`;
    subtitle.textContent = "";
    subtitle.classList.add("typing");
    let i = 0;
    const iv = setInterval(() => {
      subtitle.textContent = full.slice(0, ++i);
      if (i >= full.length) { clearInterval(iv); subtitle.classList.remove("typing"); }
    }, 35);
  }
  const title = $("header h1");
  if (title) {
    title.title = "Click me 🎉";
    title.addEventListener("click", confetti);
  }

  /* =========================================================
     13. Keyboard shortcuts
     ========================================================= */
  addEventListener("keydown", e => {
    if (e.key === "Escape") {
      closeLightbox();
      if (document.activeElement === search) { search.value = ""; runSearch(); search.blur(); }
      return;
    }
    const t = e.target;
    const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName) || t.isContentEditable;
    if (typing || e.ctrlKey || e.metaKey || e.altKey) return;

    switch (e.key) {
      case "/": e.preventDefault(); nav.scrollIntoView({ behavior: "smooth" }); search.focus(); break;
      case "t": case "T": cycleTheme(); break;
      case "c": case "C": toggleAll(); break;
      case "?": toast("Keys: / search · T theme · C collapse all · Esc close"); break;
    }
  });
})();