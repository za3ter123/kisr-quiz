// ============================================================
//  PICKER — three choices: theme, font, background.
//  Reach it with ?studio=1. Visitors never see it.
// ============================================================
(function () {
  if (new URLSearchParams(location.search).get("studio") !== "1") return;

  const SAVE_KEY = "kisr_quiz_look";
  const root = document.documentElement;

  const FONTS = [
    ["poppins", "cairo", "Poppins + Cairo", "What KISR uses"],
    ["plex", "plexar", "IBM Plex", "One family, both scripts"],
    ["grotesk", "tajawal", "Space Grotesk + Tajawal", "Technical"],
    ["sora", "almarai", "Sora + Almarai", "Rounder, softer"],
  ];
  const FAMILY = {
    poppins: "Poppins", plex: "IBM Plex Sans", grotesk: "Space Grotesk", sora: "Sora",
    cairo: "Cairo", plexar: "IBM Plex Sans Arabic", tajawal: "Tajawal", almarai: "Almarai",
  };

  const BACKGROUNDS = [
    ["grid", "Grid"], ["glow", "Glow"], ["dots", "Dots"],
    ["lines", "Lines"], ["rings", "Rings"], ["plain", "Plain"],
  ];

  // Each row names the screen it paints, because the two games are separate
  // pages now and neither carries the other's screens: the single-player page
  // has no board, the two-team page has no question or result. Painting a
  // screen that isn't in the document used to clear the active one and then
  // throw, leaving the picker on a blank page — so a row whose screen is
  // missing is simply not offered here.
  const SCREENS = [
    ["Home", "screen-home", () => showScreen("screen-home")],
    ["Question", "screen-quiz", demoQuestion],
    ["Correct", "screen-feedback", () => demoFeedback(true)],
    ["Wrong", "screen-feedback", () => demoFeedback(false)],
    ["Result", "screen-result", demoResult],
    ["Board", "screen-leaderboard", demoBoard],
  ].filter(([, id]) => document.getElementById(id));

  let look = loadLook();

  function loadLook() {
    try {
      const saved = JSON.parse(localStorage.getItem(SAVE_KEY));
      if (saved && saved.theme) return saved;
    } catch { /* fall through to the default look */ }
    return { theme: "kisr", font: 0, bg: "grid" };
  }

  function apply() {
    root.dataset.theme = look.theme;
    root.dataset.bg = look.bg;
    const [latin, arabic] = FONTS[look.font];
    root.style.setProperty("--sans", `"${FAMILY[latin]}", "${FAMILY[arabic]}", sans-serif`);
    root.style.setProperty("--sans-ar", `"${FAMILY[arabic]}", "${FAMILY[latin]}", sans-serif`);
  }

  // ---------- demo screens: paint only, never touch the real board ----------
  function demoQuestion() {
    const pool = QUESTIONS.filter((q) => q.type === "mcq");
    const q = pool[Math.floor(Math.random() * pool.length)];
    state.deck = [{ ...prepare(q), value: CONFIG.points[q.type] }];
    state.index = 0;
    state.score = 0;
    showScreen("screen-quiz");
    renderQuestion();
    stopTimer();
    document.getElementById("timer-fill").style.width = "62%";
    document.getElementById("q-counter").textContent = "04/12";
    document.getElementById("q-clock").textContent = "12";
    document.getElementById("q-score").textContent = "3.5";
  }

  function demoFeedback(good) {
    const fb = document.getElementById("screen-feedback");
    document.querySelectorAll(".screen").forEach((s) => s.classList.remove("active"));
    fb.className = "screen feedback active " + (good ? "good" : "bad");
    document.getElementById("fb-icon").innerHTML = good ? ICON_GOOD : ICON_BAD;
    document.getElementById("fb-title").textContent = good ? t().correct : t().wrong;
    document.getElementById("fb-correct").textContent = good ? "" : `${t().answerWas} ${t().tf[0]}`;
    document.getElementById("fb-points").textContent = good ? "+1" : "+0";
  }

  function demoResult() {
    document.getElementById("result-score").textContent = "8.5";
    document.getElementById("result-outof").textContent = "/ 10";
    document.getElementById("result-meta").textContent = t().metaOf(11, 13) + " · 3:42";
    document.getElementById("result-rank").textContent = t().rankOf(2);
    showScreen("screen-result");
  }

  function demoBoard() {
    const rows = [
      ["Sara Al-Mutairi", "10", "2:58"], ["عبدالعزيز", "10", "3:14"], ["Yousef", "9.5", "3:02"],
      ["نورة الفهد", "9", "3:31"], ["Dana", "8.5", "3:19"], ["Mohammed", "8", "4:05"],
    ];
    document.getElementById("lb-list").innerHTML = rows.map(([n, s, tm], i) =>
      `<li${i === 2 ? ' class="me"' : ""}><span class="lb-name">${n}</span>` +
      `<span class="lb-time">${tm}</span><span class="lb-score">${s}</span></li>`).join("");
    document.getElementById("lb-empty").style.display = "none";
    showScreen("screen-leaderboard");
  }

  // ---------- panel ----------
  const panel = document.createElement("aside");
  panel.className = "studio";
  panel.innerHTML = `
    <div class="studio-head">
      <h2>Look</h2>
      <p>A theme, a font, a background. That's it.</p>
    </div>
    <div class="studio-body">
      <h3>Screen</h3>
      <div class="screens" id="st-screens"></div>
      <h3>Theme <span class="count" id="st-count"></span></h3>
      <div class="swatch-grid" id="st-themes"></div>
      <h3>Font</h3>
      <div id="st-fonts"></div>
      <h3>Background</h3>
      <div class="chips" id="st-bgs"></div>
    </div>
    <div class="studio-foot">
      <button class="primary" id="st-save">Use this look</button>
      <button class="warn" id="st-reset">Back to default</button>
      <p class="studio-note" id="st-note"></p>
    </div>`;
  document.body.appendChild(panel);

  const toggle = document.createElement("button");
  toggle.className = "studio-toggle";
  toggle.textContent = "Hide";
  document.body.appendChild(toggle);
  root.classList.add("studio-on");
  toggle.addEventListener("click", () => {
    const hidden = panel.classList.toggle("collapsed");
    toggle.textContent = hidden ? "Look" : "Hide";
    root.classList.toggle("studio-on", !hidden);
  });

  const $$ = (id) => document.getElementById(id);
  const note = (m) => { $$("st-note").textContent = m; setTimeout(() => ($$("st-note").textContent = ""), 2200); };

  $$("st-screens").innerHTML = SCREENS.map((s, i) => `<button class="chip" data-s="${i}">${s[0]}</button>`).join("");
  $$("st-screens").addEventListener("click", (e) => {
    const b = e.target.closest(".chip");
    if (!b) return;
    $$("st-screens").querySelectorAll(".chip").forEach((c) => c.classList.remove("active"));
    b.classList.add("active");
    SCREENS[+b.dataset.s][2]();
  });

  $$("st-fonts").innerHTML = FONTS.map(([, , label, hint], i) =>
    `<button class="opt" data-f="${i}"><b>${label}</b><i>${hint}</i></button>`).join("");
  $$("st-fonts").addEventListener("click", (e) => {
    const b = e.target.closest(".opt");
    if (!b) return;
    look.font = +b.dataset.f;
    apply();
    markAll();
  });

  $$("st-bgs").innerHTML = BACKGROUNDS.map(([v, label]) =>
    `<button class="chip" data-bg="${v}">${label}</button>`).join("");
  $$("st-bgs").addEventListener("click", (e) => {
    const b = e.target.closest(".chip");
    if (!b) return;
    look.bg = b.dataset.bg;
    apply();
    markAll();
  });

  // Swatches come from themes.json, which the generator writes alongside
  // themes.css — so the picker can never show a colour the CSS doesn't have.
  fetch("themes.json").then((r) => r.json()).then((list) => {
    $$("st-count").textContent = list.length;
    $$("st-themes").innerHTML = list.map((th) =>
      `<button class="sw-btn" data-t="${th.name}" title="${th.name}">
         <span class="sw-strip">${th.sw.map((c) => `<i style="background:${c}"></i>`).join("")}</span>
         <span class="sw-name">${th.name}</span>
       </button>`).join("");
    $$("st-themes").addEventListener("click", (e) => {
      const b = e.target.closest(".sw-btn");
      if (!b) return;
      look.theme = b.dataset.t;
      apply();
      markAll();
    });
    markAll();
  });

  function markAll() {
    $$("st-themes").querySelectorAll(".sw-btn")
      .forEach((b) => b.classList.toggle("active", b.dataset.t === look.theme));
    $$("st-fonts").querySelectorAll(".opt")
      .forEach((b) => b.classList.toggle("active", +b.dataset.f === look.font));
    $$("st-bgs").querySelectorAll(".chip")
      .forEach((b) => b.classList.toggle("active", b.dataset.bg === look.bg));
  }

  $$("st-save").addEventListener("click", async () => {
    localStorage.setItem(SAVE_KEY, JSON.stringify(look));
    try {
      const res = await fetch("api/look", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(look),
      });
      note(res.ok ? "Locked in for every device" : "Saved on this device only");
    } catch {
      note("Saved on this device only");
    }
  });

  $$("st-reset").addEventListener("click", async () => {
    localStorage.removeItem(SAVE_KEY);
    const reset = { theme: "kisr", font: 0, bg: "grid" };
    try {
      await fetch("api/look", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(reset),
      });
    } catch { /* offline: local reset is enough */ }
    look = { theme: "kisr", font: 0, bg: "grid" };
    apply();
    markAll();
    note("Back to default");
  });

  const urlTheme = new URLSearchParams(location.search).get("theme");
  if (urlTheme) look.theme = urlTheme;
  apply();
  markAll();
  $$("st-screens").querySelector(".chip").classList.add("active");
})();
