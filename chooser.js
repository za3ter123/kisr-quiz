// ============================================================
//  The chooser page.
//
//  Deliberately stands alone: no questions, no leaderboard, no admin. It only
//  has to look like the rest of the booth and offer two links, so loading the
//  whole game engine here would mean a visitor downloads both games before
//  choosing one.
//
//  What it does share with the games is the two things that would look wrong
//  if they disagreed — the look, and the language.
// ============================================================

const $$ = (sel) => document.querySelectorAll(sel);

// The look picker paints real screens, and this page has none — it is two
// links. `?studio=1` has always been typed against the site root, so rather
// than let that land on a page the picker cannot work on, hand it to the
// single-player page, which carries every screen the picker paints.
if (new URLSearchParams(location.search).get("studio") === "1") {
  location.replace("solo.html" + location.search);
}

// ---------- the look ----------
// Same four pairings and the same precedence as app.js: whatever the page was
// served with, else the last one this device saw, then the server's answer.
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

  fetch("api/look", { cache: "no-store" })
    .then((res) => (res.ok ? res.json() : null))
    .then((live) => {
      if (!live || typeof live.theme !== "string") return;
      localStorage.setItem("kisr_quiz_look", JSON.stringify(live));
      paintLook(live);
    })
    .catch(() => { /* offline: the look we already painted stands */ });
})();

// ---------- language ----------
// Written to the same key the games read, so choosing English here means the
// game that opens next is already in English.
const I18N = {
  ar: {
    title: "تحدي الاستدامة",
    chooseHow: "اختر طريقة اللعب",
    modeSolo: "لاعب واحد",
    soloBlurb: "جاوب على الأسئلة بنفسك على جوالك، وسجّل اسمك على لوحة المتصدرين.",
    soloFact1: "١٠ أسئلة",
    soloFact2: "على جوالك",
    soloFact3: "لوحة متصدرين",
    modeVersus: "فريقين",
    versusBlurb: "لوحة سين جيم على شاشة البوث، فريقين يتناوبون، ومقدّم يدير الجولة.",
    versusFact1: "٦ فئات",
    versusFact2: "وسائل مساعدة",
    versusFact3: "على الشاشة",
    boothFoot: "معهد الكويت للأبحاث العلمية",
  },
  en: {
    title: "Sustainability Challenge",
    chooseHow: "Choose how to play",
    modeSolo: "Single player",
    soloBlurb: "Answer the questions yourself on your phone, and put your name on the leaderboard.",
    soloFact1: "10 questions",
    soloFact2: "On your phone",
    soloFact3: "Leaderboard",
    modeVersus: "Two teams",
    versusBlurb: "A Seen Jeem board on the booth screen, two teams taking turns, and a host running the round.",
    versusFact1: "6 categories",
    versusFact2: "Lifelines",
    versusFact3: "On the big screen",
    boothFoot: "Kuwait Institute for Scientific Research",
  },
};

let lang = localStorage.getItem("kisr_quiz_lang") || "ar";

function applyLang() {
  document.documentElement.lang = lang;
  document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
  $$(".lang-opt").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.lang === lang);
    btn.setAttribute("aria-pressed", String(btn.dataset.lang === lang));
  });
  $$("[data-i18n]").forEach((el) => {
    const v = I18N[lang][el.dataset.i18n];
    if (typeof v === "string") el.textContent = v;
  });
  localStorage.setItem("kisr_quiz_lang", lang);
}

document.querySelector(".lang-switch").addEventListener("click", (e) => {
  const btn = e.target.closest(".lang-opt");
  if (!btn || btn.dataset.lang === lang) return;
  lang = btn.dataset.lang;
  applyLang();
});

applyLang();
