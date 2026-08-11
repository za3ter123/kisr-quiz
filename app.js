// ============================================================
//  CONFIG — tweak these
// ============================================================
const CONFIG = {
  roundTotal: 10,          // every round is built to be worth exactly this many points
  points: { mcq: 1, tf: 0.5 },  // true/false is half, since a guess is already 50/50
  timeLimitSec: 20,        // seconds per question
  feedbackMs: 1800,        // how long the correct/wrong screen shows
  maxLeaderboard: 200,     // rows kept in offline storage (top 10 are shown)
  adminPin: "1234",        // hold the logo 2.5s (or Ctrl+Shift+A) then enter this
  adminHoldMs: 2500,
  // Fingerprint of the address that opens the admin panel, rather than the
  // address itself: the site is public, and a plain email in the source is
  // an email in every scraper's list. Change it with:
  //     node admin-trigger.js "whatever@you.want"
  adminHash: "82bba40cba193ea8",
  maxNameLen: 24,          // must match MAX_NAME_LEN in server.js
  // Two-team board game (سين جيم): each team drafts this many categories,
  // and every category holds one tile at each of these six point values —
  // two tiles per value keeps every category worth the same 2,400 points,
  // so picking first or last in the draft never changes what's on the table.
  boardCategoriesPerTeam: 3,
  boardTileValues: [200, 200, 400, 400, 600, 600],
  boardTimeLimitSec: 30,   // seconds per tile — the source game's own clock length
  friendCallSec: 60,       // "اتصال بصديق" replaces the clock with this instead
  scoreStepAmount: 100,    // the board screen's manual +/- correction, per tap
};

const STORAGE_KEY = "kisr_quiz_scores_v1";
const RESERVED_KEY = "kisr_quiz_reserved_v1";

// ============================================================
//  i18n
// ============================================================
const I18N = {
  ar: {
    title: "تحدي الاستدامة",
    nameLabel: "اسمك",
    namePlaceholder: "اكتب اسمك هنا",
    lvlAll: "الكل",
    start: "ابدأ",
    checking: "لحظة...",
    nameTaken: "الاسم مستخدم، اختر اسم ثاني",
    nameEmpty: "اكتب اسمك",
    nameTooLong: "الاسم طويل",
    connectionLost: "ما قدرنا نتصل، حاول مرة ثانية",
    leaderboard: "لوحة المتصدرين",
    otherMode: "الوضع الآخر",
    correct: "صح!",
    wrong: "خطأ",
    timeUp: "انتهى الوقت",
    answerWas: "الإجابة الصحيحة:",
    finalScore: "نتيجتك النهائية",
    playAgain: "لاعب جديد",
    top10: "أفضل ١٠",
    noScores: "ما في نتائج بعد",
    back: "رجوع",
    admin: "إدارة",
    exportCsv: "تنزيل CSV",
    clearAll: "مسح كل النتائج",
    close: "إغلاق",
    enterPin: "رمز الإدارة",
    kQuestion: "سؤال", kTime: "وقت", kScore: "نقاط",
    ptOne: "نقطة", ptHalf: "نصف نقطة",
    wrongPin: "رمز غلط",
    tf: ["صح", "خطأ"],
    boardEmpty: "ما في نتائج بعد",
    metaOf: (c, t) => `${c} من ${t} إجابات صحيحة`,
    rankOf: (r) => `ترتيبك: ${r}`,
    saving: "جاري حفظ نتيجتك…",
    notSaved: "ما انحفظت النتيجة — كلّم المشرف",
    clearConfirm: "تأكيد: مسح كل النتائج؟",
    clearLevel: "مسح هذه اللوحة",
    clearLevelConfirm: (lv) => `تأكيد: مسح لوحة ${lv}؟`,
    deleteConfirm: (n) => `حذف ${n} من اللوحة؟`,
    onBoard: (n) => `${n} في اللوحة`,
    localOnly: "هذي نتائجك على هذا الجهاز فقط — البوث مو شغال",
    noQuestions: "ما في أسئلة",
    modeSolo: "لاعب واحد",
    modeVersus: "فريقين",
    teamsLabel: "أسماء الفرق",
    team1: "الفريق الأول",
    team2: "الفريق الثاني",
    pause: "إيقاف مؤقت",
    resume: "استئناف",
    resetTimer: "تصفير الوقت",
    paused: "الوقت موقوف",
    turnOf: (n) => `دور ${n}`,
    teamNameEmpty: "اكتب اسم لكل فريق",
    sameName: "الفريقان بنفس الاسم، غيّر اسم الفريق الثاني",
    catsTitle: "الفئات",
    catsPicked: "المختارة",
    catCount: (n) => `${n} سؤال`,
    winnerIs: (n) => `فاز ${n}`,
    tie: "تعادل",
    rematch: "لعبة جديدة",
    vsFinal: "النتيجة النهائية",
    tilesPlayed: (n) => `${n} من ٣٦ خانة`,
    revealAnswer: "اعرض الإجابة",
    awardPrompt: "أي فريق جاوب صح؟",
    awardNone: "ولا أحد",
    endGame: "إنهاء اللعبة",
    endGameConfirm: "تأكيد: إنهاء اللعبة الآن؟",
    vsWord: "ضد",
    boardTurn: (n) => `دور ${n}`,
    lifelinesLabel: "وسائل المساعدة",
    lifelinesCaption: "وسائل المساعدة",
    backToQuestion: "ارجع للسؤال",
  },
  en: {
    title: "Sustainability Challenge",
    nameLabel: "Your name",
    namePlaceholder: "Type your name",
    lvlAll: "All",
    start: "Start",
    checking: "One moment...",
    nameTaken: "That name is taken, pick another",
    nameEmpty: "Type your name",
    nameTooLong: "That name is too long",
    connectionLost: "Couldn't reach the server, try again",
    leaderboard: "Leaderboard",
    otherMode: "Other mode",
    correct: "Correct!",
    wrong: "Wrong",
    timeUp: "Time's up",
    answerWas: "Correct answer:",
    finalScore: "Your final score",
    playAgain: "New player",
    top10: "Top 10",
    noScores: "No scores yet",
    back: "Back",
    admin: "Admin",
    exportCsv: "Download CSV",
    clearAll: "Clear all scores",
    close: "Close",
    enterPin: "Admin PIN",
    kQuestion: "Question", kTime: "Time", kScore: "Score",
    ptOne: "1 point", ptHalf: "0.5 point",
    wrongPin: "Wrong PIN",
    tf: ["True", "False"],
    boardEmpty: "No results yet",
    metaOf: (c, t) => `${c} of ${t} correct`,
    rankOf: (r) => `Your rank: ${r}`,
    saving: "Saving your score…",
    notSaved: "Score didn't save — tell the staff",
    clearConfirm: "Confirm: erase every score?",
    clearLevel: "Clear this board",
    clearLevelConfirm: (lv) => `Confirm: erase the ${lv} board?`,
    deleteConfirm: (n) => `Remove ${n} from the board?`,
    onBoard: (n) => `${n} on the board`,
    localOnly: "These are this device only — the booth is not running",
    noQuestions: "No questions available",
    modeSolo: "Single player",
    modeVersus: "Two teams",
    teamsLabel: "Team names",
    team1: "Team 1",
    team2: "Team 2",
    pause: "Pause",
    resume: "Resume",
    resetTimer: "Reset timer",
    paused: "Timer paused",
    // "Turn: <name>", not "<name> to pick" — a one-word team name made that
    // read as a broken sentence ("a to pick").
    turnOf: (n) => `Turn: ${n}`,
    teamNameEmpty: "Give each team a name",
    sameName: "Both teams have the same name — change the second one",
    catsTitle: "Categories",
    catsPicked: "Picked",
    catCount: (n) => `${n} questions`,
    winnerIs: (n) => `${n} wins`,
    tie: "It's a tie",
    rematch: "New game",
    vsFinal: "Final score",
    tilesPlayed: (n) => `${n} of 36 tiles`,
    revealAnswer: "Reveal the answer",
    awardPrompt: "Which team got it right?",
    awardNone: "No one",
    endGame: "End the game",
    endGameConfirm: "Confirm: end the game now?",
    vsWord: "vs",
    boardTurn: (n) => `Turn: ${n}`,
    lifelinesLabel: 'Lifelines',
    lifelinesCaption: "Lifelines",
    backToQuestion: "Back to the question",
  },
};

let lang = localStorage.getItem("kisr_quiz_lang") || "ar";
const t = () => I18N[lang];

function applyLang() {
  document.documentElement.lang = lang;
  document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
  document.querySelectorAll(".lang-opt").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.lang === lang);
    btn.setAttribute("aria-pressed", String(btn.dataset.lang === lang));
  });
  document.querySelectorAll("[data-i18n]").forEach((el) => {
    const v = t()[el.dataset.i18n];
    if (typeof v === "string") el.textContent = v;
  });
  document.querySelectorAll("[data-i18n-ph]").forEach((el) => {
    el.placeholder = t()[el.dataset.i18nPh];
  });
  // Icon-only controls (the clock's pause/reset buttons) carry no visible
  // text, so their label lives in the title tooltip and the a11y tree only.
  document.querySelectorAll("[data-i18n-title]").forEach((el) => {
    const v = t()[el.dataset.i18nTitle];
    if (typeof v === "string") {
      el.title = v;
      el.setAttribute("aria-label", v);
    }
  });
  localStorage.setItem("kisr_quiz_lang", lang);
}

// ============================================================
//  helpers
// ============================================================
const $ = (id) => document.getElementById(id);

/**
 * Bind a listener, but only if the page actually has that element. The two
 * games live on their own pages now, so each one is missing the other's
 * screens; without this the first absent id would throw and leave every
 * later binding unwired.
 */
const on = (id, ev, fn, opts) => {
  const el = $(id);
  if (el) el.addEventListener(ev, fn, opts);
};


function showScreen(id) {
  document.querySelectorAll(".screen").forEach((s) => s.classList.remove("active"));
  $(id).classList.add("active");
}

function shuffle(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// Highest score wins; a tie goes to whoever answered fastest.
const rankOrder = (a, b) =>
  b.score - a.score ||
  (a.timeMs ?? Infinity) - (b.timeMs ?? Infinity) ||
  a.ts - b.ts;

const nameKey = (n) => String(n).trim().toLowerCase().replace(/\s+/g, " ");

// Reads the question text/choices in the active language, falling back to the other.
function localized(q) {
  const primary = q[lang];
  const fallback = q[lang === "ar" ? "en" : "ar"];
  return primary || fallback || { q: "", choices: [] };
}

// Answer options are indexed, not colour-coded — every option stays visually
// equal until the answer is revealed.
const INDEX_LABELS = {
  ar: ["أ", "ب", "ج", "د"],
  en: ["A", "B", "C", "D"],
};

// The two marks carry the theme's own right/wrong colours. They used to be
// written as the default theme's mint and salmon, which meant that on the
// institute's own palette — a deep green and a brick red — the one moment the
// player looks hardest at the screen was drawn in another theme's colours.
const ICON_GOOD =
  '<circle cx="24" cy="24" r="22" fill="none" stroke="var(--ok)" stroke-width="1.5"/>' +
  '<path d="M15 24.5l6.5 6.5L34 18" fill="none" stroke="var(--ok)" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>';
const ICON_BAD =
  '<circle cx="24" cy="24" r="22" fill="none" stroke="var(--bad)" stroke-width="1.5"/>' +
  '<path d="M17 17l14 14M31 17L17 31" fill="none" stroke="var(--bad)" stroke-width="2.5" stroke-linecap="round"/>';

function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, (c) =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

// Turns the admin address into a short fingerprint so the address itself
// never appears in the page source. This is NOT a password — anything the
// browser can check, a determined person can work out. It only keeps the
// address away from scrapers and idle "view source". Actually deleting or
// clearing anything needs the PIN, which only the booth server ever holds.
function adminFingerprint(s) {
  let h1 = 0x811c9dc5, h2 = 5381;
  for (let i = 0; i < s.length; i++) {
    h1 = ((h1 ^ s.charCodeAt(i)) * 0x01000193) >>> 0;
    h2 = ((h2 * 33) ^ s.charCodeAt(i)) >>> 0;
  }
  return h1.toString(16).padStart(8, "0") + h2.toString(16).padStart(8, "0");
}

// ============================================================
//  BACKEND
//  Online  = server.js is serving this page. One shared board for
//            every phone, and names are unique across all of them.
//  Offline = plain static hosting. Board lives in this browser only.
// ============================================================
// Where the permanently hosted copy looks to find a running booth. The booth
// writes its current address here when it starts, so one printed QR code can
// point at the permanent site forever and still reach the live board.
const POINTER_URL =
  "https://raw.githubusercontent.com/za3ter123/kisr-quiz/main/backend.json";

const Backend = {
  online: false,
  base: "",   // "" means this same site is the server

  api(path) {
    return this.base ? `${this.base}/${path}` : path;
  },

  async reachable(base) {
    const url = base ? `${base}/api/leaderboard?mode=solo` : "api/leaderboard?mode=solo";
    try {
      const res = await fetch(url, { cache: "no-store" });
      return res.ok && (res.headers.get("content-type") || "").includes("json");
    } catch {
      return false;
    }
  },

  async detect() {
    // Served by the booth itself: nothing to look up.
    if (await this.reachable("")) {
      this.base = "";
      this.online = true;
      return true;
    }
    // Otherwise ask where the booth is today. Cache-busted, because the
    // answer changes every time the booth restarts.
    try {
      const res = await fetch(`${POINTER_URL}?t=${Date.now()}`, { cache: "no-store" });
      const pointer = res.ok ? await res.json() : null;
      if (pointer && pointer.url && await this.reachable(pointer.url)) {
        this.base = pointer.url;
        this.online = true;
        return true;
      }
    } catch { /* no booth running: this device keeps its own board */ }
    this.base = "";
    this.online = false;
    return false;
  },

  async post(route, body) {
    const res = await fetch(this.api(route), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body || {}),
    });
    return res.json();
  },

  // --- local fallbacks ---
  localScores() {
    try {
      const raw = JSON.parse(localStorage.getItem(STORAGE_KEY));
      return Array.isArray(raw) ? raw : [];
    } catch {
      return [];
    }
  },
  localReserved() {
    try {
      const raw = JSON.parse(localStorage.getItem(RESERVED_KEY));
      return Array.isArray(raw) ? raw : [];
    } catch {
      return [];
    }
  },

  // Each mode keeps its own board, so every call is scoped to one mode.
  // `full` asks for the whole board rather than the visitors' top ten.
  async top(mode, full) {
    if (this.online) {
      const url = this.api(`api/leaderboard?mode=${encodeURIComponent(mode)}${full ? "&all=1" : ""}`);
      const data = await (await fetch(url, { cache: "no-store" })).json();
      return { top: data.top || [], count: data.count || 0, allCount: data.allCount || 0 };
    }
    const ranked = this.localScores().filter((e) => e.mode === mode).sort(rankOrder);
    return {
      top: full ? ranked : ranked.slice(0, 10),
      count: ranked.length,
      allCount: this.localScores().length,
    };
  },

  // A name is claimed per mode, so one visitor can play solo and versus.
  async reserve(name, mode) {
    if (this.online) return this.post("api/reserve", { name, mode });
    const slot = `${mode}|${nameKey(name)}`;
    const taken = new Set([
      ...this.localScores().map((e) => `${e.mode}|${nameKey(e.name)}`),
      ...this.localReserved(),
    ]);
    if (taken.has(slot)) return { ok: false, reason: "taken" };
    const reserved = this.localReserved();
    reserved.push(slot);
    localStorage.setItem(RESERVED_KEY, JSON.stringify(reserved));
    return { ok: true, name };
  },

  async submit(entry) {
    if (this.online) return this.post("api/score", entry);
    const all = this.localScores();
    all.push(entry);
    all.sort(rankOrder);
    const trimmed = all.slice(0, CONFIG.maxLeaderboard);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(trimmed));
    const rank = trimmed.findIndex((e) => e.ts === entry.ts && nameKey(e.name) === nameKey(entry.name)) + 1;
    return { ok: true, rank, top: trimmed.slice(0, 10) };
  },

  // No mode clears everything; a mode clears just that board, since each
  // one has its own giveaway and they end at different times.
  async reset(mode) {
    if (this.online) return this.post("api/reset", { pin: adminKey(), ...(mode ? { mode } : {}) });
    if (!mode) {
      localStorage.removeItem(STORAGE_KEY);
      localStorage.removeItem(RESERVED_KEY);
      return { ok: true };
    }
    localStorage.setItem(STORAGE_KEY,
      JSON.stringify(this.localScores().filter((e) => e.mode !== mode)));
    localStorage.setItem(RESERVED_KEY,
      JSON.stringify(this.localReserved().filter((s) => !s.startsWith(mode + "|"))));
    return { ok: true };
  },

  // Removing someone frees their name too, so a typo can be deleted and the
  // same visitor can play that mode again.
  async remove(mode, name) {
    if (this.online) return this.post("api/delete", { mode, name, pin: adminKey() });
    const slot = `${mode}|${nameKey(name)}`;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(
      this.localScores().filter((e) => `${e.mode}|${nameKey(e.name)}` !== slot)));
    localStorage.setItem(RESERVED_KEY,
      JSON.stringify(this.localReserved().filter((s) => s !== slot)));
    return { ok: true };
  },
};

// ============================================================
//  game state
// ============================================================
const state = {
  name: "",
  mode: "solo",   // "solo" = one player on the board, "versus" = two teams
  deck: [],
  index: 0,
  score: 0,
  correct: 0,
  askedAt: 0,
  timerId: null,
  rafId: null,
  meKey: null,
  roundWorth: CONFIG.roundTotal,
  elapsedMs: 0,
};

// Draws questions until the round is worth exactly roundTotal points. If the
// bank doesn't hold that many points, the round is worth whatever it has
// and the score is shown out of that instead.
function buildDeck() {
  const pool = QUESTIONS;

  const deck = [];
  let worth = 0;
  for (const q of shuffle(pool)) {
    const value = CONFIG.points[q.type];
    if (worth + value > CONFIG.roundTotal) continue; // would overshoot 10
    deck.push({ ...prepare(q), value });
    worth += value;
    if (worth >= CONFIG.roundTotal) break;
  }
  return { deck, worth };
}

// 10 stays "10", 9.5 stays "9.5" — no trailing ".0" on the booth screen.
const fmtScore = (n) => (Number.isInteger(n) ? String(n) : n.toFixed(1));

function fmtDuration(ms) {
  const total = Math.round(ms / 1000);
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, "0")}`;
}

// Freezes each question into a render-ready shape with options already shuffled.
function prepare(q) {
  const L = localized(q);
  if (q.type === "tf") {
    // True is always on top, False underneath. Swapping them around made
    // people read the same two words fresh every time for no gain, and the
    // position never carried any information anyway.
    return {
      text: L.q,
      options: t().tf,
      answerIndex: q.answer === true ? 0 : 1,
      type: "tf",
    };
  }
  const order = shuffle(L.choices.map((_, i) => i));
  return {
    text: L.q,
    options: order.map((i) => L.choices[i]),
    answerIndex: order.indexOf(q.answer),
    type: "mcq",
  };
}

function startGame() {
  const { deck, worth } = buildDeck();
  if (!deck.length) {
    showNameError(t().noQuestions);
    return;
  }
  state.deck = deck;
  state.roundWorth = worth;
  state.index = 0;
  state.score = 0;
  state.correct = 0;
  state.elapsedMs = 0;
  showScreen("screen-quiz");
  renderQuestion();
}

const pad2 = (n) => String(n).padStart(2, "0");

function renderQuestion() {
  const q = state.deck[state.index];
  $("q-counter").textContent = `${pad2(state.index + 1)}/${pad2(state.deck.length)}`;
  $("q-score").textContent = fmtScore(state.score);
  $("q-worth").textContent = q.value === 1 ? t().ptOne : t().ptHalf;
  $("q-text").textContent = q.text;

  const letters = INDEX_LABELS[lang] || INDEX_LABELS.en;
  const box = $("answers");
  box.className = "answers" + (q.type === "tf" ? " tf" : "");
  box.innerHTML = q.options
    .map((opt, i) =>
      `<button class="answer" type="button" data-i="${i}">` +
      `<span class="idx" aria-hidden="true">${letters[i]}</span>` +
      `<span class="label">${escapeHtml(opt)}</span></button>`)
    .join("");
  box.querySelectorAll(".answer").forEach((btn) => {
    btn.addEventListener("click", () => answer(Number(btn.dataset.i)), { once: true });
  });

  state.askedAt = performance.now();
  startTimer();
}

function startTimer() {
  const fill = $("timer-fill");
  fill.className = "timer-fill";
  const limitMs = CONFIG.timeLimitSec * 1000;

  const clock = $("q-clock");
  // The bar is redrawn every frame, but a layout property (width) forces a
  // layout pass each time even though nothing around it ever moves — a
  // transform is compositor-only. The clock text and colour band only
  // actually change once a second, so those writes are skipped in between
  // rather than reapplying the same value 60 times for nothing.
  let lastSec = -1;
  let lastBand = "";
  const tick = () => {
    const elapsed = performance.now() - state.askedAt;
    const left = Math.max(0, 1 - elapsed / limitMs);
    fill.style.transform = `scaleX(${left})`;
    const secLeft = Math.ceil((limitMs - elapsed) / 1000);
    if (secLeft !== lastSec) {
      lastSec = secLeft;
      clock.textContent = pad2(secLeft);
    }
    const band = left < 0.2 ? "timer-fill danger" : left < 0.5 ? "timer-fill warn" : "timer-fill";
    if (band !== lastBand) {
      lastBand = band;
      fill.className = band;
    }
    if (left > 0) state.rafId = requestAnimationFrame(tick);
  };
  tick();

  state.timerId = setTimeout(() => answer(null), limitMs);
}

function stopTimer() {
  clearTimeout(state.timerId);
  cancelAnimationFrame(state.rafId);
}

function answer(picked) {
  stopTimer();
  const q = state.deck[state.index];
  const elapsed = performance.now() - state.askedAt;
  const isCorrect = picked === q.answerIndex;
  const gained = isCorrect ? q.value : 0;

  state.elapsedMs += elapsed; // total time is the tie-breaker on the leaderboard

  if (isCorrect) {
    state.correct++;
    state.score += gained;
  }

  const box = $("answers");
  box.classList.add("locked");
  box.querySelectorAll(".answer").forEach((btn, i) => {
    if (i === q.answerIndex) btn.classList.add("reveal");
    else if (i === picked) btn.classList.add("missed"); // show what they actually chose
    else btn.classList.add("dim");
  });
  $("q-score").textContent = fmtScore(state.score);

  setTimeout(() => showFeedback(isCorrect, picked === null, q, gained), 550);
}

// Painting the verdict is the same whoever answered; only what happens
// after it differs between one player and two teams.
function paintFeedback(isCorrect, timedOut, q, gained) {
  const fb = $("screen-feedback");
  fb.className = "screen feedback active " + (isCorrect ? "good" : "bad");
  document.querySelectorAll(".screen").forEach((s) => {
    if (s !== fb) s.classList.remove("active");
  });

  $("fb-icon").innerHTML = isCorrect ? ICON_GOOD : ICON_BAD;
  $("fb-title").textContent = isCorrect ? t().correct : timedOut ? t().timeUp : t().wrong;
  $("fb-correct").textContent = isCorrect ? "" : `${t().answerWas} ${q.options[q.answerIndex]}`;
  $("fb-points").textContent = isCorrect ? "+" + fmtScore(gained) : "+0";
}

function showFeedback(isCorrect, timedOut, q, gained) {
  paintFeedback(isCorrect, timedOut, q, gained);

  setTimeout(() => {
    state.index++;
    if (state.index < state.deck.length) {
      showScreen("screen-quiz");
      renderQuestion();
    } else {
      finish();
    }
  }, CONFIG.feedbackMs);
}

async function finish() {
  const entry = {
    name: state.name,
    score: state.score,
    outOf: state.roundWorth,
    correct: state.correct,
    total: state.deck.length,
    timeMs: Math.round(state.elapsedMs),
    mode: state.mode,
    ts: Date.now(),
  };
  state.meKey = nameKey(state.name);

  $("result-score").textContent = fmtScore(state.score);
  $("result-outof").textContent = `/ ${fmtScore(state.roundWorth)}`;
  $("result-meta").textContent =
    `${t().metaOf(state.correct, state.deck.length)} · ${fmtDuration(state.elapsedMs)}`;
  $("result-rank").textContent = "";
  showScreen("screen-result");

  $("result-rank").textContent = t().saving;
  const res = await submitWithRetry(entry);
  $("result-rank").textContent =
    res ? (res.rank ? t().rankOf(res.rank) : "") : t().notSaved;
}

// A dropped signal at the moment a round ends used to lose the score
// silently: the visitor saw their points but never reached the board, so
// they could not win anything. Keep trying for about two minutes, then
// say so plainly rather than pretending it saved.
const RETRY_DELAYS = [0, 1000, 3000, 6000, 10000, 20000, 30000, 30000, 30000];

async function submitWithRetry(entry) {
  for (const wait of RETRY_DELAYS) {
    if (wait) await new Promise((done) => setTimeout(done, wait));
    try {
      const res = await Backend.submit(entry);
      // A name clash is an answer, not a network problem — retrying it
      // would just fail the same way nine more times.
      if (res && (res.ok !== false || res.reason)) return res;
    } catch { /* still down: wait and try again */ }
  }
  return null;
}

// ============================================================
//  two teams — سين جيم board
//  A category draft, a 6x6 board of tiles, a host running the clock and
//  judging every award. Both teams land on the versus leaderboard when the
//  match ends, reserved and scored the same way a solo player is.
// ============================================================
// The five real lifelines, translated from the source game. Each team picks
// exactly three of these on the setup screen, before a match can start.
const LIFELINES = [
  { id: "friend", ar: "اتصال بصديق", en: "Call a friend" },
  { id: "pit", ar: "الحفرة", en: "The pit" },
  { id: "twoAnswers", ar: "جاوب جوابين", en: "Two answers" },
  { id: "rest", ar: "استريح", en: "Bench a player" },
  { id: "trap", ar: "الفخ", en: "The trap" },
];
const lifelineName = (def) => def[lang] || def.ar;
const lifelineDef = (id) => LIFELINES.find((l) => l.id === id);

// One small outline icon per lifeline, so the board's corner panels can show
// which three a team drafted without spelling each one out in text.
const LIFELINE_ICONS = {
  friend: '<path d="M21 16.5v2.7a1.8 1.8 0 0 1-2 1.8 17.6 17.6 0 0 1-7.7-2.7 17.3 17.3 0 0 1-5.3-5.3A17.6 17.6 0 0 1 3.3 5 1.8 1.8 0 0 1 5 3h2.7a1.8 1.8 0 0 1 1.8 1.5c.1.9.3 1.7.6 2.5a1.8 1.8 0 0 1-.4 1.9L8.6 10a14 14 0 0 0 5.3 5.3l1.1-1.1a1.8 1.8 0 0 1 1.9-.4c.8.3 1.6.5 2.5.6a1.8 1.8 0 0 1 1.6 1.8z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>',
  pit: '<circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M8 11l4 4 4-4M12 7v8" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>',
  twoAnswers: '<rect x="9" y="9" width="9" height="9" rx="1.6" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M6 15V6a1.6 1.6 0 0 1 1.6-1.6H16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>',
  rest: '<circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M10 8.5v7M14 8.5v7" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>',
  trap: '<path d="M12 3 2 20h20L12 3z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><path d="M12 9.5v4.2M12 16.7h.01" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>',
};

// Every team gets the same three powers, every match. Drafting three of five
// was a setup step that bought nothing at a booth — visitors are strangers
// picking blind, and the host had one more thing to explain before a game
// could start. The other two definitions stay in LIFELINES only so an old
// saved match still renders its icons.
const FIXED_LIFELINES = ["pit", "twoAnswers", "friend"];

function buildLifelineState(ids) {
  const picked = {};
  ids.forEach((id) => { picked[id] = { used: false }; });
  return picked;
}

const board = {
  teams: [
    { name: "", score: 0, tilesWon: 0, lifelines: {} },
    { name: "", score: 0, tilesWon: 0, lifelines: {} },
  ],
  picks: [],        // packs chosen so far, in draft order — this is the board's column order
  pickTurn: 0,
  categories: [],   // [{ pack, tiles: [{ value, question, spent }] }]
  turn: 0,          // which team picks the next tile
  spentCount: 0,
  totalWorth: 0,
  current: null,    // the tile currently open on screen-board-question
};

// A category's name in the active language, falling back to the other —
// packs hold their name directly rather than nested under q/a.
const packLabel = (pack) => pack[lang] || pack[lang === "ar" ? "en" : "ar"] || pack.id;

// One question per tile value. If a pack is short at some value, the slot
// is filled from whatever else in the pack hasn't been used yet — the tile
// still shows the slot's own value, never the question's original one.
function drawCategoryTiles(pack) {
  const pool = pack.questions || [];
  const used = new Set();
  let short = false;

  const tiles = CONFIG.boardTileValues.map((value) => {
    let q = pool.find((cand) => cand.points === value && !used.has(cand));
    if (!q) { q = pool.find((cand) => !used.has(cand)); short = true; }
    if (!q) { q = pool[0]; short = true; } // pack has fewer than 6 questions: reuse rather than leave a tile empty
    if (q) used.add(q);
    return { value, question: q, spent: false };
  });

  if (short) {
    console.warn(`packs.js: category "${pack.id}" is short of questions at some point value — filled from its other questions.`);
  }
  return tiles;
}

// A media block is rendered by type, so a second type is one more case here
// rather than a change to every screen that shows a question.
function renderMedia(media) {
  if (!media) return "";
  switch (media.type) {
    case "image": return `<img src="${escapeHtml(media.src)}" alt="">`;
    default: return "";
  }
}

// ---- the host's clock: it stops, it starts, it goes back to full ----
// The same clock the old alternating versus round used — pause/resume/reset
// are unchanged. Only the timeout no longer auto-submits an answer, since
// awarding here is always a manual host decision.
const vsClock = {
  limitMs: CONFIG.boardTimeLimitSec * 1000,
  leftMs: 0,
  startedAt: 0,
  running: false,
  rafId: null,
  timeoutId: null,
  lastSec: -1,   // last painted second, so the text node is only touched once it actually changes
  lastBand: "",  // last painted colour band, same reasoning
};

const vsLeftMs = () =>
  vsClock.running
    ? Math.max(0, vsClock.leftMs - (performance.now() - vsClock.startedAt))
    : vsClock.leftMs;

function vsClockPaint() {
  const ratio = vsLeftMs() / vsClock.limitMs;
  const fill = $("bq-timer-fill");
  // Same fix as the solo timer: transform instead of width so the bar never
  // forces a layout pass, and the clock text / colour band are only written
  // when the second (or band) actually changes rather than every frame.
  fill.style.transform = `scaleX(${ratio})`;
  const band = "timer-fill" + (ratio < 0.2 ? " danger" : ratio < 0.5 ? " warn" : "");
  if (band !== vsClock.lastBand) {
    vsClock.lastBand = band;
    fill.className = band;
  }
  const secLeft = Math.ceil(vsLeftMs() / 1000);
  if (secLeft !== vsClock.lastSec) {
    vsClock.lastSec = secLeft;
    $("bq-clock").textContent = pad2(secLeft);
  }
  if (vsClock.running) vsClock.rafId = requestAnimationFrame(vsClockPaint);
}

function vsClockStop() {
  vsClock.running = false;
  clearTimeout(vsClock.timeoutId);
  cancelAnimationFrame(vsClock.rafId);
}

function vsClockResume() {
  if (vsClock.running || vsClock.leftMs <= 0) return;
  const runFor = vsClock.leftMs;
  vsClock.running = true;
  vsClock.startedAt = performance.now();
  vsClock.timeoutId = setTimeout(() => {
    vsClockStop();
    vsClock.leftMs = 0;
    vsClockPaint();
  }, runFor);
  vsClockPaint();
}

function vsClockPause() {
  if (!vsClock.running) return;
  vsClock.leftMs = vsLeftMs();
  vsClockStop();
  vsClockPaint();
}

function vsClockRestart(ms) {
  vsClockStop();
  vsClock.leftMs = ms;
  vsClock.lastSec = -1;
  vsClock.lastBand = "";
  vsClockResume();
}

// ---- category draft ----
function startCategoryPick() {
  board.picks = [];
  board.pickTurn = 0;
  board.categories = [];
  board.current = null;
  showScreen("screen-categories");
  renderCategoryPicker();
}

function renderCategoryPicker() {
  $("cat-turn").textContent = t().turnOf(board.teams[board.pickTurn].name);
  $("cat-grid").innerHTML = PACKS.map((pack, i) => {
    const chosen = board.picks.includes(pack);
    const label = packLabel(pack);
    const count = t().catCount(pack.questions.length);
    // Same cover photo the board card uses, as a background so a missing
    // file degrades to the accent wash instead of a broken image slot.
    const bg = pack.cover ? ` style="--cat-bg: url('${escapeHtml(pack.cover)}')"` : "";
    return `<button type="button" class="cat-btn${chosen ? " chosen" : ""}" data-i="${i}"` +
      `${chosen ? " disabled" : ""} title="${escapeHtml(label)} — ${escapeHtml(count)}"${bg}>` +
      // The number alone. Spelling it out fits «12 سؤال» but not "12
      // questions", which grew across the card and under the info dot.
      // The full phrase is on the card's own tooltip.
      `<span class="cat-btn-count">${pack.questions.length}</span>` +
      `<span class="cat-btn-info" aria-hidden="true">i</span>` +
      `<span class="cat-btn-tick" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M4 12.5l5.2 5.2L20 7"/></svg></span>` +
      `<span class="cat-btn-name">${escapeHtml(label)}</span>` +
    `</button>`;
  }).join("");
  renderPickRail();
}

// The draft so far, down the side of the library. Strict alternation means
// even slots belong to the first team and odd ones to the second, so an
// empty slot can name its owner without a separate per-team counter.
function renderPickRail() {
  const slots = CONFIG.boardCategoriesPerTeam * 2;
  let html = "";
  for (let n = 0; n < slots; n++) {
    const pack = board.picks[n];
    const team = n % 2;
    const bg = pack && pack.cover ? ` style="--cat-bg: url('${escapeHtml(pack.cover)}')"` : "";
    html += `<div class="rail-slot t${team}${pack ? " filled" : ""}"${bg}>` +
      `<span class="rail-slot-name">${escapeHtml(pack ? packLabel(pack) : board.teams[team].name)}</span>` +
    `</div>`;
  }
  $("cat-rail").innerHTML = html;
}

// Strict alternation means stopping at six picks always lands on exactly
// three per team, with no separate per-team counter to keep in sync.
function pickCategory(pack) {
  if (board.picks.includes(pack)) return;
  board.picks.push(pack);
  if (board.picks.length >= CONFIG.boardCategoriesPerTeam * 2) {
    finishCategoryPick();
    return;
  }
  board.pickTurn = 1 - board.pickTurn;
  renderCategoryPicker();
}

function finishCategoryPick() {
  board.categories = board.picks.map((pack) => ({ pack, tiles: drawCategoryTiles(pack) }));
  board.totalWorth = board.categories.length * CONFIG.boardTileValues.reduce((a, b) => a + b, 0);
  board.spentCount = 0;
  board.turn = 0;
  coverReady.clear();
  showScreen("screen-board");
  renderBoard();
  preloadMatchAssets(); // fire-and-forget: covers pop in as they decode, tile images are warm by the time a host reaches them
}

// ---- board screen ----
// Each corner panel shows only the three lifelines that team actually
// drafted, as an icon rather than a text label — spent ones stay in place,
// just visibly dimmed, same as a spent point pill on the board itself.
function paintLifeIcons(id, lifelines) {
  $(id).innerHTML = Object.keys(lifelines).map((k) => {
    const used = lifelines[k].used;
    return `<span class="life-icon${used ? " used" : ""}" title="${escapeHtml(lifelineName(lifelineDef(k)))}">` +
      `<svg viewBox="0 0 24 24">${LIFELINE_ICONS[k] || ""}</svg></span>`;
  }).join("");
}

function boardPaintScores() {
  board.teams.forEach((team, i) => {
    $(`board-name-${i}`).textContent = team.name;
    $(`board-score-${i}`).textContent = fmtScore(team.score);
    $(`board-card-${i}`).classList.toggle("active", i === board.turn);
    paintLifeIcons(`board-life-${i}`, team.lifelines);
  });
  $("board-topbar-title").textContent = `${board.teams[0].name} ${t().vsWord} ${board.teams[1].name}`;
  // Whose pick it is, stated outright. The active team's card is already
  // highlighted, but across a booth table a highlight is easy to miss and
  // the host is the one who has to keep the turn straight.
  $("board-turn").textContent = t().boardTurn(board.teams[board.turn].name);
}

// A category's cover photo, once it has actually decoded — see
// preloadMatchAssets(). Kept outside `pack` itself so drawing a fresh set of
// tiles for a rematch never carries a stale image reference forward.
const coverReady = new Map(); // pack -> decoded <img> src

// Every category is a simple vertical stack — name, then the cover photo,
// then all six of its tiles underneath as two rows of three (200/200/400
// over 400/600/600, the order CONFIG.boardTileValues already lists them in).
// That is a deliberate simplification of the source game's own board, which
// flanks each card with a column of pills on either side — the client asked
// for the plainer shape instead, and it is also the one that still holds
// together at phone width.
// The six tiles split into two columns of three, one down each side of the
// cover — 200/400/600 on the left, 200/400/600 on the right, which is how
// the source game lays a category out. `side` picks which three.
function renderPillCol(catIndex, cat, side) {
  const order = [0, 2, 4, 1, 3, 5];            // 200,400,600 | 200,400,600
  const picks = side === 0 ? order.slice(0, 3) : order.slice(3);
  return picks.map((row) => {
    const tile = cat.tiles[row];
    return `<button type="button" class="board-tile${tile.spent ? " spent" : ""}" ` +
      `data-cat="${catIndex}" data-row="${row}" ${tile.spent ? "disabled" : ""}>` +
      `<span class="data">${tile.value}</span></button>`;
  }).join("");
}

function renderBoard() {
  boardPaintScores();
  $("board-grid").innerHTML = board.categories.map((cat, catIndex) => {
    // Set the cover unconditionally. Waiting for decode() to resolve first
    // leaves the board grey whenever the page is not the foreground tab —
    // Chrome defers decoding for hidden pages, so the promise simply never
    // settles. A background-image needs no such permission: it paints as
    // soon as the bytes are there, and they are preloaded at startup.
    const cover = cat.pack.cover || null;
    const bg = cover ? ` style="--cat-bg: url('${escapeHtml(cover)}')"` : "";
    return (
      `<div class="cat-group">` +
        `<div class="cat-pills">${renderPillCol(catIndex, cat, 0)}</div>` +
        `<div class="cat-card"${bg}>` +
          `<span class="cat-card-name">${escapeHtml(packLabel(cat.pack))}</span>` +
        `</div>` +
        `<div class="cat-pills">${renderPillCol(catIndex, cat, 1)}</div>` +
      `</div>`
    );
  }).join("");
}

// Swaps a category card's fallback colour for its real cover once the image
// has actually decoded, without rebuilding the tiles around it — awarding a
// point elsewhere calls renderBoard() again anyway, so this only matters for
// the first paint, before any tile has been touched.
function paintCoverCard(pack) {
  const src = coverReady.get(pack);
  if (!src) return;
  const catIndex = board.categories.findIndex((cat) => cat.pack === pack);
  if (catIndex < 0) return;
  const card = document.querySelector(`.board-tile[data-cat="${catIndex}"]`)
    ?.closest(".cat-group")?.querySelector(".cat-card");
  if (card) card.style.setProperty("--cat-bg", `url('${src}')`);
}

// A decoded image never stalls the frame it's dropped into. Both the cover
// photos and every tile's own picture are fetched and decoded as soon as the
// draft ends — while the host is still looking at the empty board — so
// nothing decodes for the first time mid-transition once a tile opens.
const decodedImages = new Set();

function preloadImage(src) {
  if (decodedImages.has(src)) return Promise.resolve(true);
  const img = new Image();
  img.src = src;
  return (img.decode ? img.decode() : Promise.resolve())
    .then(() => { decodedImages.add(src); return true; })
    .catch(() => false); // missing or broken: the caller's fallback stands
}

// The seven covers together weigh about half a megabyte, so there is no
// reason to wait for a match to start fetching them. Doing it at load means
// the board paints complete on the very first frame instead of the photos
// popping in a second later, which is what it looked like before.
function preloadAllCovers() {
  if (typeof PACKS === "undefined") return;
  // Plain fetch, not decode(): this only needs the bytes in cache before a
  // board ever asks for them, and decode() stalls indefinitely on a hidden
  // page, which is exactly when a warm cache matters most.
  PACKS.forEach((pack) => { if (pack.cover) { const img = new Image(); img.src = pack.cover; } });
}

function preloadMatchAssets() {
  board.categories.forEach((cat) => {
    if (cat.pack.cover) {
      preloadImage(cat.pack.cover).then((ok) => {
        if (ok) {
          coverReady.set(cat.pack, cat.pack.cover);
          paintCoverCard(cat.pack);
        }
      });
    }
    cat.tiles.forEach((tile) => {
      const media = tile.question && tile.question.media;
      if (media && media.type === "image") preloadImage(media.src);
    });
  });
}

// ---- question screen ----
function bqPaintScores() {
  board.teams.forEach((team, i) => {
    $(`bq-name-${i}`).textContent = team.name;
    $(`bq-score-${i}`).textContent = fmtScore(team.score);
  });
  $("bq-award-0").textContent = board.teams[0].name;
  $("bq-award-1").textContent = board.teams[1].name;
}

// Each team only ever has the three buttons it drafted at setup, and any of
// them can be pressed at any point in the round — a team calls الحفرة when it
// decides to, not when the game asks. Only one team can trap a given tile, so
// once either has, the other's button closes too.
function bqRenderLifelineButtons() {
  board.teams.forEach((team, i) => {
    $(`bq-life-${i}`).innerHTML = Object.keys(team.lifelines).map((id) => {
      const used = team.lifelines[id].used;
      const trapClosed = id === "trap" && board.current.trapBy != null;
      const name = escapeHtml(lifelineName(lifelineDef(id)));
      return `<button type="button" class="life-btn" data-team="${i}" data-id="${id}" ` +
        `title="${name}" aria-label="${name}" ` +
        `${used || trapClosed ? "disabled" : ""}><svg viewBox="0 0 24 24">${LIFELINE_ICONS[id] || ""}</svg></button>`;
    }).join("");
  });
}

function paintFlags() {
  const chips = board.current.flags.map(({ team, id }) =>
    `${board.teams[team].name}: ${lifelineName(lifelineDef(id))}`);
  $("bq-flags").textContent = chips.join(" · ");
}

const ICON_PAUSE = '<path d="M9 6v12M15 6v12" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>';
const ICON_PLAY = '<path d="M8 5.5l11 6.5-11 6.5v-13z" fill="currentColor"/>';

function bqPaintControls() {
  const btn = $("bq-pause");
  const label = vsClock.running ? t().pause : t().resume;
  btn.innerHTML = `<svg viewBox="0 0 24 24">${vsClock.running ? ICON_PAUSE : ICON_PLAY}</svg>`;
  btn.title = label;
  btn.setAttribute("aria-label", label);
  $("screen-board-question").classList.toggle("paused", !vsClock.running);
}

// Tapping a tile puts the question up and starts the clock right away —
// no step in between. Any lifeline, الحفرة included, is a button a team
// presses whenever it wants during the round.
function openTile(catIndex, row) {
  const cat = board.categories[catIndex];
  const tile = cat.tiles[row];
  if (tile.spent) return;

  board.current = { catIndex, row, value: tile.value, phase: "live", pitBy: null, trapBy: null, flags: [] };
  showScreen("screen-board-question");

  $("bq-cat").textContent = packLabel(cat.pack);
  $("bq-worth").textContent = fmtScore(tile.value);
  $("bq-text").hidden = false;
  $("bq-text").textContent = tile.question ? localized(tile.question).q || "" : "";
  const media = tile.question && tile.question.media;
  $("bq-media").innerHTML = renderMedia(media);
  $("bq-media").hidden = !media;
  $("bq-answer").hidden = true;
  $("bq-answer").textContent = "";
  $("bq-actions").hidden = false;
  $("bq-award").hidden = true;
  $("bq-card").classList.remove("revealed");

  vsClock.limitMs = CONFIG.boardTimeLimitSec * 1000;
  vsClockRestart(vsClock.limitMs);

  bqPaintScores();
  bqRenderLifelineButtons();
  paintFlags();
  bqPaintControls();
}

// ---- lifelines ----
function useLifeline(teamIndex, kind) {
  if (!board.current) return;
  const team = board.teams[teamIndex];
  const life = team.lifelines[kind];
  if (!life || life.used) return;

  if (kind === "pit") {
    life.used = true;
    board.current.pitBy = teamIndex;
  } else if (kind === "trap") {
    if (board.current.trapBy != null) return; // one trap per tile
    life.used = true;
    board.current.trapBy = teamIndex;
  } else if (kind === "friend") {
    life.used = true;
    vsClock.limitMs = CONFIG.friendCallSec * 1000;
    vsClockRestart(vsClock.limitMs);
  } else {
    // "جاوب جوابين" and "استريح" change nothing here — they're a note to
    // the host, who judges the award with them in mind.
    life.used = true;
  }
  board.current.flags.push({ team: teamIndex, id: kind });

  bqRenderLifelineButtons();
  paintFlags();
  bqPaintControls();
}

function revealTile() {
  if (!board.current || board.current.phase !== "live") return;
  board.current.phase = "revealed";

  const cat = board.categories[board.current.catIndex];
  const tile = cat.tiles[board.current.row];
  $("bq-answer").hidden = false;
  $("bq-answer").textContent = tile.question ? localized(tile.question).a || "" : "";
  // The answer is the biggest thing on the card once it lands, so the picture
  // above it gives back some height rather than pushing it off the screen.
  $("bq-card").classList.add("revealed");
  $("bq-actions").hidden = true;
  $("bq-award").hidden = false;
  // Awarding starts collapsed behind its own pill, next to the one that lets
  // the host undo an accidental reveal rather than jumping straight to it.
  $("bq-award-pills").hidden = false;
  $("bq-award-choice").hidden = true;
}

// The host tapped "reveal" by mistake, or wants the question back up for the
// room to keep guessing — this is the only phase change that goes backward.
function unrevealTile() {
  if (!board.current || board.current.phase !== "revealed") return;
  board.current.phase = "live";
  $("bq-answer").hidden = true;
  $("bq-card").classList.remove("revealed");
  $("bq-award").hidden = true;
  $("bq-actions").hidden = false;
}

// winner is 0, 1 or null ("ولا أحد").
// الحفرة: a correct answer from the team that dug it also costs the other
//   team the same amount; a wrong answer costs the digging team nothing.
// الفخ: the question was handed to the other team. Getting it right pays as
//   normal; getting it wrong costs THEM the tile's points.
function awardTile(winner) {
  const { catIndex, row, pitBy, trapBy } = board.current;
  const cat = board.categories[catIndex];
  const tile = cat.tiles[row];
  const value = tile.value;

  if (winner != null) {
    board.teams[winner].score += value;
    board.teams[winner].tilesWon++;
  }
  if (pitBy != null && winner === pitBy) {
    board.teams[1 - pitBy].score -= value;
  }
  if (trapBy != null) {
    const opponent = 1 - trapBy;
    if (winner !== opponent) board.teams[opponent].score -= value;
  }

  tile.spent = true;
  board.spentCount++;
  board.turn = 1 - board.turn; // alternates regardless of who won the tile
  vsClockStop();
  board.current = null;

  showScreen("screen-board");
  renderBoard();

  if (board.spentCount >= 36) finishBoard();
}

// ---- end of match ----
function finishBoard() {
  vsClockStop();
  board.current = null;

  const [a, b] = board.teams;
  const lead = a.score === b.score ? null : a.score > b.score ? a : b;

  $("vs-result-label").textContent = t().vsFinal;
  board.teams.forEach((team, i) => {
    $(`vs-final-name-${i}`).textContent = team.name;
    $(`vs-final-score-${i}`).textContent = fmtScore(team.score);
    $(`vs-final-${i}`).classList.toggle("won", team === lead);
  });
  $("vs-winner").textContent = lead ? t().winnerIs(lead.name) : t().tie;
  $("vs-result-meta").textContent = t().tilesPlayed(board.spentCount);
  showScreen("screen-versus-result");
}

function startBoardRematch() {
  board.teams.forEach((team) => {
    team.score = 0;
    team.tilesWon = 0;
    // Same three lifelines the team drafted at setup, just fresh again.
    Object.values(team.lifelines).forEach((life) => { life.used = false; });
  });
  startCategoryPick();
}

// A two-team match posts nothing. The teams are in the same room playing each
// other on one screen, so the result is settled the moment the board runs out
// — a ranking against strangers who played hours earlier says nothing about
// who won here, and the two names are a group's joke for one match rather than
// a person to put on a board.

// ============================================================
//  leaderboard screen — single player only
// ============================================================
async function renderLeaderboard() {
  showScreen("screen-leaderboard");

  const list = $("lb-list");
  list.innerHTML = "";

  let top = [];
  try {
    ({ top } = await Backend.top("solo"));
  } catch {
    top = [];
  }

  list.innerHTML = top
    .map((e) => {
      const me = nameKey(e.name) === state.meKey ? ' class="me"' : "";
      const time = e.timeMs ? `<span class="lb-time">${fmtDuration(e.timeMs)}</span>` : "";
      return `<li${me}><span class="lb-name">${escapeHtml(e.name)}</span>${time}` +
             `<span class="lb-score">${fmtScore(e.score)}</span></li>`;
    })
    .join("");
  $("lb-empty").style.display = top.length ? "none" : "block";

  // With no booth running there is nowhere shared to put a score, so this
  // board is only what this phone has done. Say so here rather than let
  // someone assume they are competing when they are not.
  $("lb-local").style.display = Backend.online ? "none" : "block";
}

// ============================================================
//  name entry
// ============================================================
function showNameError(msg) {
  const el = $("name-error");
  el.textContent = msg;
  el.classList.toggle("visible", Boolean(msg));
}

async function handleStart(event) {
  event.preventDefault();

  // A team name is not reserved the way a solo player's is: the same booth
  // crowd plays round after round under the same two names, so the only rule
  // is that the two teams in THIS game can't both be called the same thing.
  if (state.mode === "versus") {
    showNameError("");

    const teamInputs = [$("team-1"), $("team-2")];
    const teamNames = teamInputs.map((el) => el.value.trim().replace(/\s+/g, " "));

    // No falling back to "الفريق الأول": the two names label the score panels
    // and every turn prompt for the whole match, so a team that never named
    // itself doesn't get to start.
    const blank = teamNames.findIndex((n) => !n);
    if (blank !== -1) {
      showNameError(t().teamNameEmpty);
      teamInputs[blank].focus();
      return;
    }

    const tooLong = teamNames.findIndex((n) => n.length > CONFIG.maxNameLen);
    if (tooLong !== -1) {
      showNameError(t().nameTooLong);
      teamInputs[tooLong].focus();
      return;
    }

    if (nameKey(teamNames[0]) === nameKey(teamNames[1])) {
      showNameError(t().sameName);
      teamInputs[1].select();
      teamInputs[1].focus();
      return;
    }

    board.teams[0] = { name: teamNames[0], score: 0, tilesWon: 0, lifelines: buildLifelineState(FIXED_LIFELINES) };
    board.teams[1] = { name: teamNames[1], score: 0, tilesWon: 0, lifelines: buildLifelineState(FIXED_LIFELINES) };
    startCategoryPick();
    return;
  }

  const input = $("player-name");
  const btn = $("start-btn");
  const name = input.value.trim().replace(/\s+/g, " ");

  showNameError("");

  // Typing the admin address instead of a name opens the panel. It never
  // reaches the board and never claims the name, in either language.
  if (adminFingerprint(name.toLowerCase()) === CONFIG.adminHash) {
    input.value = "";
    openAdmin();
    return;
  }

  if (!name) {
    showNameError(t().nameEmpty);
    input.focus();
    return;
  }

  // The box holds 48 so the admin address fits; a real name still stops at
  // the 24 the server accepts, said here rather than after a round trip.
  if (name.length > CONFIG.maxNameLen) {
    showNameError(t().nameTooLong);
    input.focus();
    return;
  }

  btn.disabled = true;
  btn.textContent = t().checking;

  let res;
  try {
    res = await Backend.reserve(name, state.mode);
  } catch {
    res = { ok: false, reason: "offline" };
  }

  btn.disabled = false;
  btn.textContent = t().start;

  if (!res.ok) {
    const messages = { taken: t().nameTaken, too_long: t().nameTooLong, empty: t().nameEmpty };
    showNameError(messages[res.reason] || t().connectionLost);
    input.select();
    input.focus();
    return;
  }

  state.name = res.name || name;
  startGame();
}

function resetToHome() {
  vsClockStop();
  board.current = null;
  $("player-name").value = "";
  showNameError("");
  showScreen("screen-home");
}

// ============================================================
//  admin
// ============================================================
async function exportCsv() {
  if (Backend.online) {
    window.location.href = Backend.api("api/export.csv");
    return;
  }
  const rows = Backend.localScores().sort((a, b) => b.score - a.score || a.ts - b.ts);
  const header = "rank,name,score,correct,total,mode,timestamp";
  const body = rows
    .map((e, i) =>
      [i + 1, `"${String(e.name).replace(/"/g, '""')}"`, e.score, e.correct, e.total, e.mode,
       new Date(e.ts).toISOString()].join(","))
    .join("\n");
  const BOM = "﻿"; // makes Excel read the Arabic names correctly
  const blob = new Blob([BOM + header + "\n" + body], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `kisr-quiz-scores-${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

// The admin sees the whole board rather than a top ten, with every row
// removable. There is only one board to see: a two-team match posts nothing.
const adminMode = "solo";

async function renderAdmin() {
  let rows = [];
  try {
    rows = (await Backend.top(adminMode, true)).top;
  } catch {
    $("admin-count").textContent = "?";
    return;
  }

  $("admin-count").textContent = t().onBoard(rows.length);
  $("admin-empty").style.display = rows.length ? "none" : "block";
  $("admin-list").innerHTML = rows.map((entry, i) => `
    <li>
      <span class="admin-rank">${String(i + 1).padStart(2, "0")}</span>
      <span class="admin-name">${escapeHtml(entry.name)}</span>
      <span class="admin-score">${fmtScore(entry.score)}</span>
      <button type="button" class="admin-del" data-name="${escapeHtml(entry.name)}"
              aria-label="remove">&#10005;</button>
    </li>`).join("");
}

// ============================================================
//  wiring
// ============================================================
document.querySelector(".lang-switch")?.addEventListener("click", (e) => {
  const btn = e.target.closest(".lang-opt");
  if (!btn || btn.dataset.lang === lang) return;
  lang = btn.dataset.lang;
  applyLang();
});

/**
 * Which game this page is. The two modes have their own pages now, so the mode
 * is a property of the page rather than something a visitor toggles — the
 * chooser at index.html is what sends them to one or the other.
 *
 * A page with the old combined home screen has no data-mode and keeps the old
 * behaviour, so this stays true whichever way the booth is served.
 */
const pageMode = document.body.dataset.mode;
if (pageMode === "solo" || pageMode === "versus") {
  state.mode = pageMode;
  const solo = pageMode === "solo";
  // A hidden field the browser still requires blocks a submit it cannot point
  // at, so on each page only that page's own fields are required.
  const playerName = $("player-name");
  if (playerName) playerName.required = solo;
  for (const id of ["team-1", "team-2"]) {
    const el = $(id);
    if (el) el.required = !solo;
  }
}

on("mode-row", "click", (e) => {
  const btn = e.target.closest(".level");
  if (!btn || btn.dataset.mode === state.mode) return;
  $("mode-row").querySelectorAll(".level").forEach((b) => b.classList.remove("active"));
  btn.classList.add("active");
  state.mode = btn.dataset.mode;
  showNameError("");

  const solo = state.mode === "solo";
  $("solo-fields").hidden = !solo;
  $("versus-fields").hidden = solo;
  // A hidden field the browser still requires blocks the submit it cannot
  // point at, so the requirement travels with the field.
  $("player-name").required = solo;
  $("team-1").required = !solo;
  $("team-2").required = !solo;
});

on("start-form", "submit", handleStart);
on("player-name", "input", () => showNameError(""));


on("cat-grid", "click", (e) => {
  const btn = e.target.closest(".cat-btn");
  if (!btn || btn.disabled) return;
  pickCategory(PACKS[Number(btn.dataset.i)]);
});

on("board-grid", "click", (e) => {
  const btn = e.target.closest(".board-tile");
  if (!btn || btn.disabled) return;
  openTile(Number(btn.dataset.cat), Number(btn.dataset.row));
});

on("board-end", "click", () => {
  if (!confirm(t().endGameConfirm)) return;
  finishBoard();
});

// A manual correction, for when a ruling gets disputed and reopening the
// tile isn't the fix — same board.teams the tile-award path itself updates,
// so the leaderboard submit at the end of the match sees it either way.
on("screen-board", "click", (e) => {
  const btn = e.target.closest(".score-btn");
  if (!btn) return;
  const team = Number(btn.dataset.team);
  const dir = Number(btn.dataset.dir);
  board.teams[team].score += dir * CONFIG.scoreStepAmount;
  boardPaintScores();
});

document.querySelectorAll("#bq-card-0 .life-row, #bq-card-1 .life-row").forEach((row) => {
  row.addEventListener("click", (e) => {
    const btn = e.target.closest(".life-btn");
    if (!btn || btn.disabled) return;
    useLifeline(Number(btn.dataset.team), btn.dataset.id);
  });
});

on("bq-reveal", "click", revealTile);
on("bq-unreveal", "click", unrevealTile);
on("bq-award-open", "click", () => {
  $("bq-award-pills").hidden = true;
  $("bq-award-choice").hidden = false;
});

on("bq-award", "click", (e) => {
  const btn = e.target.closest(".bq-award-btn");
  if (!btn) return;
  awardTile(btn.dataset.award === "none" ? null : Number(btn.dataset.award));
});

on("bq-pause", "click", () => {
  if (!board.current) return;
  if (vsClock.running) vsClockPause();
  else vsClockResume();
  bqPaintControls();
});

on("bq-reset", "click", () => {
  if (!board.current) return;
  const wasRunning = vsClock.running;
  vsClockStop();
  vsClock.leftMs = vsClock.limitMs;
  if (wasRunning) vsClockResume();
  else vsClockPaint();
  bqPaintControls();
});

on("vs-again", "click", startBoardRematch);
on("vs-home", "click", resetToHome);

on("to-leaderboard", "click", renderLeaderboard);
on("result-leaderboard", "click", renderLeaderboard);
on("lb-back", "click", resetToHome);
on("result-again", "click", () => {
  resetToHome();
  $("player-name").focus();
});

// ---- admin is deliberately unreachable by accident ----
// Hold the logo for 2.5s, or press Ctrl+Shift+A, then enter the PIN.
let holdTimer = null;
let pinEntry = "";

function openPin() {
  pinEntry = "";
  paintPinDots();
  $("pin-error").textContent = "";
  $("pin-panel").hidden = false;
}

function openAdmin() {
  renderAdmin();
  $("admin-panel").hidden = false;
}

// The PIN the booth server checks. Held for this tab only, so walking away
// from the laptop does not leave the panel armed on it forever.
const adminKey = () => sessionStorage.getItem("kisr_admin_pin") || "";

// Deleting and clearing need the PIN; viewing the board does not. If we do
// not have it yet, ask once and carry on with whatever was being done.
let pendingAdminAction = null;

function withAdminPin(action) {
  if (adminKey()) return action();
  pendingAdminAction = action;
  openPin();
}

function paintPinDots() {
  $("pin-dots").querySelectorAll("i").forEach((dot, i) => {
    dot.classList.toggle("on", i < pinEntry.length);
  });
}

async function pressPinKey(k) {
  if (k === "clear") pinEntry = "";
  else if (k === "del") pinEntry = pinEntry.slice(0, -1);
  else if (pinEntry.length < CONFIG.adminPin.length) pinEntry += k;
  paintPinDots();
  $("pin-error").textContent = "";

  if (pinEntry.length < CONFIG.adminPin.length) return;

  // The booth decides, not this page — the PIN it checks against is never
  // sent to the browser. With no booth running, fall back to the local one.
  let good;
  if (Backend.online) {
    try {
      good = (await Backend.post("api/admin-check", { pin: pinEntry })).ok === true;
    } catch {
      good = false;
    }
  } else {
    good = pinEntry === CONFIG.adminPin;
  }

  if (good) {
    sessionStorage.setItem("kisr_admin_pin", pinEntry);
    $("pin-panel").hidden = true;
    const next = pendingAdminAction;
    pendingAdminAction = null;
    if (next) next();
    else openAdmin();
  } else {
    $("pin-error").textContent = t().wrongPin;
    const card = $("pin-panel").querySelector(".admin-card");
    card.classList.remove("pin-panel-shake");
    void card.offsetWidth; // restart the animation
    card.classList.add("pin-panel-shake");
    pinEntry = "";
    paintPinDots();
  }
}

const mark = $("brand-mark");
mark.addEventListener("pointerdown", () => {
  holdTimer = setTimeout(openPin, CONFIG.adminHoldMs);
});
["pointerup", "pointerleave", "pointercancel"].forEach((evt) =>
  mark.addEventListener(evt, () => clearTimeout(holdTimer)));

document.addEventListener("keydown", (e) => {
  if (e.ctrlKey && e.shiftKey && e.key.toLowerCase() === "a") openPin();
});

on("keypad", "click", (e) => {
  const btn = e.target.closest("button");
  if (btn) pressPinKey(btn.dataset.k);
});
on("pin-cancel", "click", () => {
  pendingAdminAction = null;
  $("pin-panel").hidden = true;
});
on("admin-close", "click", () => { $("admin-panel").hidden = true; });
on("admin-export", "click", exportCsv);

// Every one of these can lose someone their place, so each reports back
// rather than quietly doing nothing when the PIN is wrong.
async function adminDo(work) {
  const res = await work();
  if (res && res.ok === false && res.reason === "bad_pin") {
    sessionStorage.removeItem("kisr_admin_pin"); // stale: ask again next time
    $("admin-count").textContent = t().wrongPin;
    return;
  }
  renderAdmin();
}

on("admin-list", "click", (e) => {
  const btn = e.target.closest(".admin-del");
  if (!btn) return;
  const name = btn.dataset.name;
  if (!confirm(t().deleteConfirm(name))) return;
  withAdminPin(() => adminDo(() => Backend.remove(adminMode, name)));
});

on("admin-clear-level", "click", () => {
  if (!confirm(t().clearLevelConfirm(t().modeSolo))) return;
  withAdminPin(() => adminDo(async () => {
    const res = await Backend.reset(adminMode);
    state.meKey = null;
    return res;
  }));
});

on("admin-clear", "click", () => {
  if (!confirm(t().clearConfirm)) return;
  withAdminPin(() => adminDo(async () => {
    const res = await Backend.reset();
    state.meKey = null;
    return res;
  }));
});

// ============================================================
//  boot
// ============================================================
// The look saved from the picker: theme, font pairing and background.
const FONT_SETS = [
  ["Poppins", "Cairo"], ["IBM Plex Sans", "IBM Plex Sans Arabic"],
  ["Space Grotesk", "Tajawal"], ["Sora", "Almarai"],
];
function paintLook(look) {
  const el = document.documentElement;
  el.dataset.theme = new URLSearchParams(location.search).get("theme") || look.theme;
  el.dataset.bg = look.bg || "grid";
  const [latin, arabic] = FONT_SETS[look.font] || FONT_SETS[0];
  el.style.setProperty("--sans", `"${latin}", "${arabic}", sans-serif`);
  el.style.setProperty("--sans-ar", `"${arabic}", "${latin}", sans-serif`);
}

(function applySavedLook() {
  // Paint immediately from whatever we already know, so nothing flashes:
  // the look the page was served with, else the last one this device saw.
  let look = { theme: "kisr", font: 0, bg: "grid" };
  if (window.__LOOK && window.__LOOK.theme) {
    look = window.__LOOK;
  } else {
    try {
      const saved = JSON.parse(localStorage.getItem("kisr_quiz_look"));
      if (saved && saved.theme) look = saved;
    } catch { /* keep the default look */ }
  }
  paintLook(look);

  // Then ask the server, which is the one place all devices agree on. On a
  // static host there is no injected look, so this is how phones catch up.
  // Not while the picker is open — that would repaint over what is being
  // chosen right now.
  if (new URLSearchParams(location.search).get("studio") === "1") return;
  fetch("api/look", { cache: "no-store" })
    .then((res) => (res.ok ? res.json() : null))
    .then((live) => {
      if (!live || typeof live.theme !== "string") return;
      localStorage.setItem("kisr_quiz_look", JSON.stringify(live));
      paintLook(live);
    })
    .catch(() => { /* offline: the look we already painted stands */ });
})();

applyLang();
preloadAllCovers();
Backend.detect().then(applyLang);

