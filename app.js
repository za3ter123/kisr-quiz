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
  // Two teams share one screen and answer in turn, so a round is twice as
  // long in questions as it is in turns. Six each keeps a match to roughly
  // five minutes, which is as long as a queue at the booth will wait.
  versusPerTeam: 6,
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
    levelLabel: "المستوى",
    lvlAll: "الكل", lvlEasy: "سهل", lvlMedium: "متوسط", lvlHard: "صعب",
    start: "ابدأ",
    checking: "لحظة...",
    nameTaken: "الاسم مستخدم، اختر اسم ثاني",
    nameEmpty: "اكتب اسمك",
    nameTooLong: "الاسم طويل",
    connectionLost: "ما قدرنا نتصل، حاول مرة ثانية",
    leaderboard: "لوحة المتصدرين",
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
    diff: { easy: "سهل", medium: "متوسط", hard: "صعب" },
    metaOf: (c, t) => `${c} من ${t} إجابات صحيحة`,
    rankOf: (r) => `ترتيبك: ${r}`,
    saving: "جاري حفظ نتيجتك…",
    notSaved: "ما انحفظت النتيجة — كلّم المشرف",
    clearConfirm: "تأكيد: مسح كل النتائج؟",
    clearLevel: "مسح هذا المستوى",
    clearLevelConfirm: (lv) => `تأكيد: مسح لوحة ${lv}؟`,
    deleteConfirm: (n) => `حذف ${n} من اللوحة؟`,
    onBoard: (n) => `${n} في اللوحة`,
    localOnly: "هذي نتائجك على هذا الجهاز فقط — البوث مو شغال",
    noQuestions: "ما في أسئلة بهذا المستوى",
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
    winnerIs: (n) => `فاز ${n}`,
    tie: "تعادل",
    rematch: "لعبة جديدة",
    vsFinal: "النتيجة النهائية",
    vsMeta: (q) => `${q} أسئلة لكل فريق`,
  },
  en: {
    title: "Sustainability Challenge",
    nameLabel: "Your name",
    namePlaceholder: "Type your name",
    levelLabel: "Level",
    lvlAll: "All", lvlEasy: "Easy", lvlMedium: "Medium", lvlHard: "Hard",
    start: "Start",
    checking: "One moment...",
    nameTaken: "That name is taken, pick another",
    nameEmpty: "Type your name",
    nameTooLong: "That name is too long",
    connectionLost: "Couldn't reach the server, try again",
    leaderboard: "Leaderboard",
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
    diff: { easy: "Easy", medium: "Medium", hard: "Hard" },
    metaOf: (c, t) => `${c} of ${t} correct`,
    rankOf: (r) => `Your rank: ${r}`,
    saving: "Saving your score…",
    notSaved: "Score didn't save — tell the staff",
    clearConfirm: "Confirm: erase every score?",
    clearLevel: "Clear this level",
    clearLevelConfirm: (lv) => `Confirm: erase the ${lv} board?`,
    deleteConfirm: (n) => `Remove ${n} from the board?`,
    onBoard: (n) => `${n} on the board`,
    localOnly: "These are this device only — the booth is not running",
    noQuestions: "No questions at this level",
    modeSolo: "Single player",
    modeVersus: "Two teams",
    teamsLabel: "Team names",
    team1: "Team 1",
    team2: "Team 2",
    pause: "Pause",
    resume: "Resume",
    resetTimer: "Reset timer",
    paused: "Timer paused",
    turnOf: (n) => `${n} to answer`,
    winnerIs: (n) => `${n} wins`,
    tie: "It's a tie",
    rematch: "New game",
    vsFinal: "Final score",
    vsMeta: (q) => `${q} questions each`,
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
  localStorage.setItem("kisr_quiz_lang", lang);
}

// ============================================================
//  helpers
// ============================================================
const $ = (id) => document.getElementById(id);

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

const ICON_GOOD =
  '<circle cx="24" cy="24" r="22" fill="none" stroke="#3fd39c" stroke-width="1.5"/>' +
  '<path d="M15 24.5l6.5 6.5L34 18" fill="none" stroke="#3fd39c" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>';
const ICON_BAD =
  '<circle cx="24" cy="24" r="22" fill="none" stroke="#e05b6e" stroke-width="1.5"/>' +
  '<path d="M17 17l14 14M31 17L17 31" fill="none" stroke="#e05b6e" stroke-width="2.5" stroke-linecap="round"/>';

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
    const url = base ? `${base}/api/leaderboard?level=easy` : "api/leaderboard?level=easy";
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

  // Each level keeps its own board, so every call is scoped to one level.
  // `full` asks for the whole board rather than the visitors' top ten.
  async top(level, full) {
    if (this.online) {
      const url = this.api(`api/leaderboard?level=${encodeURIComponent(level)}${full ? "&all=1" : ""}`);
      const data = await (await fetch(url, { cache: "no-store" })).json();
      return { top: data.top || [], count: data.count || 0, allCount: data.allCount || 0 };
    }
    const ranked = this.localScores().filter((e) => e.level === level).sort(rankOrder);
    return {
      top: full ? ranked : ranked.slice(0, 10),
      count: ranked.length,
      allCount: this.localScores().length,
    };
  },

  // A name is claimed per level, so one visitor can play easy, medium and hard.
  async reserve(name, level) {
    if (this.online) return this.post("api/reserve", { name, level });
    const slot = `${level}|${nameKey(name)}`;
    const taken = new Set([
      ...this.localScores().map((e) => `${e.level}|${nameKey(e.name)}`),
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

  // No level clears everything; a level clears just that board, since each
  // one has its own giveaway and they end at different times.
  async reset(level) {
    if (this.online) return this.post("api/reset", { pin: adminKey(), ...(level ? { level } : {}) });
    if (!level) {
      localStorage.removeItem(STORAGE_KEY);
      localStorage.removeItem(RESERVED_KEY);
      return { ok: true };
    }
    localStorage.setItem(STORAGE_KEY,
      JSON.stringify(this.localScores().filter((e) => e.level !== level)));
    localStorage.setItem(RESERVED_KEY,
      JSON.stringify(this.localReserved().filter((s) => !s.startsWith(level + "|"))));
    return { ok: true };
  },

  // Removing someone frees their name too, so a typo can be deleted and the
  // same visitor can play that level again.
  async remove(level, name) {
    if (this.online) return this.post("api/delete", { level, name, pin: adminKey() });
    const slot = `${level}|${nameKey(name)}`;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(
      this.localScores().filter((e) => `${e.level}|${nameKey(e.name)}` !== slot)));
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
  level: "easy",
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
// selected level doesn't hold that many points, the round is worth whatever
// the level has and the score is shown out of that instead.
function buildDeck() {
  const pool = QUESTIONS.filter((q) => q.difficulty === state.level);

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
      difficulty: q.difficulty,
      type: "tf",
    };
  }
  const order = shuffle(L.choices.map((_, i) => i));
  return {
    text: L.q,
    options: order.map((i) => L.choices[i]),
    answerIndex: order.indexOf(q.answer),
    difficulty: q.difficulty,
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
  $("q-difficulty").textContent = t().diff[q.difficulty] || "";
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
  const tick = () => {
    const elapsed = performance.now() - state.askedAt;
    const left = Math.max(0, 1 - elapsed / limitMs);
    fill.style.width = (left * 100).toFixed(2) + "%";
    clock.textContent = pad2(Math.ceil((limitMs - elapsed) / 1000));
    if (left < 0.2) fill.className = "timer-fill danger";
    else if (left < 0.5) fill.className = "timer-fill warn";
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
    level: state.level,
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
//  two teams
//  One screen, two teams, alternating turns, a host holding the
//  clock. Nothing here reaches the leaderboard: the names are
//  labels on a scoreboard, so none is reserved and none is saved.
// ============================================================
const versus = {
  teams: [{ name: "", score: 0 }, { name: "", score: 0 }],
  deck: [],
  index: 0,
  turn: 0,
  live: false,   // a question is on screen and still answerable
};

// Questions are drawn in same-value pairs, one of each pair per team, so
// whatever the level holds both teams play for exactly the same points.
function buildVersusDeck() {
  const pool = shuffle(QUESTIONS.filter((q) => q.difficulty === state.level));
  const taken = new Set();
  const deck = [];
  let worth = 0; // one team's half of the round

  for (const q of pool) {
    if (taken.has(q)) continue;
    const value = CONFIG.points[q.type];
    if (worth + value > CONFIG.roundTotal) continue;
    const twin = pool.find((o) => o !== q && o.type === q.type && !taken.has(o));
    if (!twin) continue; // nothing left to ask the other team in exchange
    taken.add(q);
    taken.add(twin);
    deck.push({ ...prepare(q), value }, { ...prepare(twin), value });
    worth += value;
    if (worth >= CONFIG.roundTotal || deck.length >= CONFIG.versusPerTeam * 2) break;
  }
  return deck;
}

// ---- the host's clock: it stops, it starts, it goes back to full ----
const vsClock = {
  limitMs: CONFIG.timeLimitSec * 1000,
  leftMs: 0,
  startedAt: 0,
  running: false,
  rafId: null,
  timeoutId: null,
};

const vsLeftMs = () =>
  vsClock.running
    ? Math.max(0, vsClock.leftMs - (performance.now() - vsClock.startedAt))
    : vsClock.leftMs;

function vsClockPaint() {
  const ratio = vsLeftMs() / vsClock.limitMs;
  const fill = $("vs-timer-fill");
  fill.style.width = (ratio * 100).toFixed(2) + "%";
  fill.className = "timer-fill" + (ratio < 0.2 ? " danger" : ratio < 0.5 ? " warn" : "");
  $("vs-clock").textContent = pad2(Math.ceil(vsLeftMs() / 1000));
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
    vsAnswer(null);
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
  vsClockResume();
}

// ---- painting ----
function vsPaintScores() {
  versus.teams.forEach((team, i) => {
    $(`vs-name-${i}`).textContent = team.name;
    $(`vs-score-${i}`).textContent = fmtScore(team.score);
    $(`vs-card-${i}`).classList.toggle("active", i === versus.turn);
  });
}

// A stopped clock has to look stopped, or the host cannot tell whether the
// round is waiting on them or on the team.
function vsPaintControls() {
  const held = versus.live && !vsClock.running;
  $("vs-pause").textContent = vsClock.running ? t().pause : t().resume;
  $("vs-pause").disabled = !versus.live;
  $("vs-reset").disabled = !versus.live;
  $("screen-versus").classList.toggle("paused", held);
  $("vs-answers").classList.toggle("locked", held);
  $("vs-turn").textContent = held
    ? t().paused
    : t().turnOf(versus.teams[versus.turn].name);
}

function vsRenderQuestion() {
  const q = versus.deck[versus.index];
  versus.turn = versus.index % 2;
  versus.live = true;

  $("vs-counter").textContent = `${pad2(versus.index + 1)}/${pad2(versus.deck.length)}`;
  $("vs-worth").textContent = q.value === 1 ? t().ptOne : t().ptHalf;
  $("vs-text").textContent = q.text;
  vsPaintScores();

  const letters = INDEX_LABELS[lang] || INDEX_LABELS.en;
  const box = $("vs-answers");
  box.className = "answers" + (q.type === "tf" ? " tf" : "");
  box.innerHTML = q.options
    .map((opt, i) =>
      `<button class="answer" type="button" data-i="${i}">` +
      `<span class="idx" aria-hidden="true">${letters[i]}</span>` +
      `<span class="label">${escapeHtml(opt)}</span></button>`)
    .join("");
  box.querySelectorAll(".answer").forEach((btn) => {
    btn.addEventListener("click", () => vsAnswer(Number(btn.dataset.i)), { once: true });
  });

  vsClockRestart(vsClock.limitMs);
  vsPaintControls();
}

function vsAnswer(picked) {
  if (!versus.live) return;
  versus.live = false;
  vsClockStop();

  const q = versus.deck[versus.index];
  const team = versus.teams[versus.turn];
  const isCorrect = picked === q.answerIndex;
  const gained = isCorrect ? q.value : 0;
  if (isCorrect) team.score += gained;

  const box = $("vs-answers");
  box.classList.add("locked");
  box.querySelectorAll(".answer").forEach((btn, i) => {
    if (i === q.answerIndex) btn.classList.add("reveal");
    else if (i === picked) btn.classList.add("missed");
    else btn.classList.add("dim");
  });
  vsPaintScores();
  vsPaintControls();

  setTimeout(() => {
    paintFeedback(isCorrect, picked === null, q, gained);
    setTimeout(() => {
      versus.index++;
      if (versus.index < versus.deck.length) {
        showScreen("screen-versus");
        vsRenderQuestion();
      } else {
        vsFinish();
      }
    }, CONFIG.feedbackMs);
  }, 550);
}

function vsFinish() {
  vsClockStop();
  versus.live = false;

  const [a, b] = versus.teams;
  const lead = a.score === b.score ? null : a.score > b.score ? a : b;

  $("vs-result-label").textContent = t().vsFinal;
  versus.teams.forEach((team, i) => {
    $(`vs-final-name-${i}`).textContent = team.name;
    $(`vs-final-score-${i}`).textContent = fmtScore(team.score);
    $(`vs-final-${i}`).classList.toggle("won", team === lead);
  });
  $("vs-winner").textContent = lead ? t().winnerIs(lead.name) : t().tie;
  $("vs-result-meta").textContent = t().vsMeta(versus.deck.length / 2);
  showScreen("screen-versus-result");
}

function startVersus() {
  const deck = buildVersusDeck();
  if (!deck.length) {
    showNameError(t().noQuestions);
    return;
  }
  versus.deck = deck;
  versus.index = 0;
  versus.turn = 0;
  versus.teams.forEach((team) => { team.score = 0; });
  showScreen("screen-versus");
  vsRenderQuestion();
}

// ============================================================
//  leaderboard screen
// ============================================================
let boardLevel = "easy";

async function renderLeaderboard(level) {
  if (level) boardLevel = level;
  showScreen("screen-leaderboard");

  document.querySelectorAll(".lb-tab").forEach((tab) => {
    tab.classList.toggle("active", tab.dataset.level === boardLevel);
  });

  const list = $("lb-list");
  list.innerHTML = "";

  let top = [];
  try {
    ({ top } = await Backend.top(boardLevel));
  } catch {
    top = [];
  }

  list.innerHTML = top
    .map((e) => {
      const me = nameKey(e.name) === state.meKey && boardLevel === state.level ? ' class="me"' : "";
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

  // Two teams play locally: no name to reserve, no round trip to wait on.
  if (state.mode === "versus") {
    showNameError("");
    versus.teams[0].name = $("team-1").value.trim().replace(/\s+/g, " ") || t().team1;
    versus.teams[1].name = $("team-2").value.trim().replace(/\s+/g, " ") || t().team2;
    startVersus();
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
    res = await Backend.reserve(name, state.level);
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
  versus.live = false;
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
  const header = "rank,name,score,correct,total,level,timestamp";
  const body = rows
    .map((e, i) =>
      [i + 1, `"${String(e.name).replace(/"/g, '""')}"`, e.score, e.correct, e.total, e.level,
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

// The admin sees one level at a time, the whole board rather than a top
// ten, with every row removable.
let adminLevel = "easy";

async function renderAdmin(level) {
  if (level) adminLevel = level;
  $("admin-tabs").querySelectorAll(".lb-tab").forEach((tab) =>
    tab.classList.toggle("active", tab.dataset.level === adminLevel));

  let rows = [];
  try {
    rows = (await Backend.top(adminLevel, true)).top;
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
document.querySelector(".lang-switch").addEventListener("click", (e) => {
  const btn = e.target.closest(".lang-opt");
  if (!btn || btn.dataset.lang === lang) return;
  lang = btn.dataset.lang;
  applyLang();
});

$("level-row").addEventListener("click", (e) => {
  const btn = e.target.closest(".level");
  if (!btn) return;
  document.querySelectorAll(".level").forEach((b) => b.classList.remove("active"));
  btn.classList.add("active");
  state.level = btn.dataset.level;
});

$("mode-row").addEventListener("click", (e) => {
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
});

$("start-form").addEventListener("submit", handleStart);
$("player-name").addEventListener("input", () => showNameError(""));

$("vs-pause").addEventListener("click", () => {
  if (!versus.live) return;
  if (vsClock.running) vsClockPause();
  else vsClockResume();
  vsPaintControls();
});

$("vs-reset").addEventListener("click", () => {
  if (!versus.live) return;
  const wasRunning = vsClock.running;
  vsClockStop();
  vsClock.leftMs = vsClock.limitMs;
  if (wasRunning) vsClockResume();
  else vsClockPaint();
  vsPaintControls();
});

$("vs-again").addEventListener("click", startVersus);
$("vs-home").addEventListener("click", resetToHome);

$("to-leaderboard").addEventListener("click", () => renderLeaderboard(state.level));
$("result-leaderboard").addEventListener("click", () => renderLeaderboard(state.level));
$("lb-back").addEventListener("click", resetToHome);
$("result-again").addEventListener("click", () => {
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
  renderAdmin(state.level);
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

$("keypad").addEventListener("click", (e) => {
  const btn = e.target.closest("button");
  if (btn) pressPinKey(btn.dataset.k);
});
$("pin-cancel").addEventListener("click", () => {
  pendingAdminAction = null;
  $("pin-panel").hidden = true;
});
$("admin-close").addEventListener("click", () => { $("admin-panel").hidden = true; });
$("admin-export").addEventListener("click", exportCsv);

$("admin-tabs").addEventListener("click", (e) => {
  const tab = e.target.closest(".lb-tab");
  if (tab) renderAdmin(tab.dataset.level);
});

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

$("admin-list").addEventListener("click", (e) => {
  const btn = e.target.closest(".admin-del");
  if (!btn) return;
  const name = btn.dataset.name;
  if (!confirm(t().deleteConfirm(name))) return;
  withAdminPin(() => adminDo(() => Backend.remove(adminLevel, name)));
});

$("admin-clear-level").addEventListener("click", () => {
  if (!confirm(t().clearLevelConfirm(t().diff[adminLevel]))) return;
  withAdminPin(() => adminDo(async () => {
    const res = await Backend.reset(adminLevel);
    state.meKey = null;
    return res;
  }));
});

$("admin-clear").addEventListener("click", () => {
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
Backend.detect().then(applyLang);

$("lb-tabs").addEventListener("click", (e) => {
  const tab = e.target.closest(".lb-tab");
  if (tab) renderLeaderboard(tab.dataset.level);
});
