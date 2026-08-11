// Measures how guessable the bank is WITHOUT knowing any sustainability.
// A visitor who never read the booth should score near chance. Anything
// that beats chance is a tell we are handing them for free.
// Pass a path to audit a candidate bank before it replaces the live one.
const fs = require("fs");
const FILE = process.argv[2] || __dirname + "/questions.js";
const src = fs.readFileSync(FILE, "utf8");
const QUESTIONS = new Function(src + "; return QUESTIONS;")();

// A tell can live in one language and not the other, so every length-based
// measurement below runs once per language the bank actually carries.
const LANGS = ["ar", "en"].filter((l) => QUESTIONS.some((q) => q[l]));
const VISIBLE_LEAD = 3;   // characters an option must lead by to be spottable
const pct = (n, d) => (d ? (100 * n / d).toFixed(0) + "%" : "—");

console.log(`bank: ${QUESTIONS.length} questions\n`);

// ---- 1. true/false balance -------------------------------------------------
// If most answers are True, "always say True" beats reading the question.
console.log("TRUE/FALSE BALANCE  (want close to 50/50)");
const allTf = QUESTIONS.filter((q) => q.type === "tf");
const allYes = allTf.filter((q) => q.answer === true).length;
console.log(`  OVERALL ${allTf.length} questions, ${pct(allYes, allTf.length)} true`);
console.log(`  -> always guessing "true" scores ${pct(allYes, allTf.length)}\n`);

// ---- 2. is the right answer the longest one? ------------------------------
// The oldest trick in multiple choice: pick the wordiest option.
console.log("LONGEST-OPTION TELL  (want about 25%, chance for 4 options)");
// Only a CLEAR longest option is a tell. If two options tie for longest,
// picking "the long one" does not tell you which, so that is not a leak.
for (const lang of LANGS) {
  let longestWins = 0, visibleWins = 0, ties = 0, mcqTotal = 0, correctLen = 0, wrongLen = 0, wrongCount = 0;
  for (const q of QUESTIONS) {
    if (q.type !== "mcq") continue;
    const choices = (q[lang] || q).choices;
    if (!choices) continue;
    mcqTotal++;
    const lens = choices.map((c) => c.length);
    const max = Math.max(...lens);
    const atMax = lens.filter((l) => l === max).length;
    if (atMax > 1) ties++;
    else if (lens[q.answer] === max) {
      longestWins++;
      // Leading by one character is not something a visitor can see, so
      // count separately the cases where the answer visibly sticks out.
      const runnerUp = Math.max(...lens.filter((_, i) => i !== q.answer));
      if (max - runnerUp >= VISIBLE_LEAD) visibleWins++;
    }
    correctLen += lens[q.answer];
    lens.forEach((l, i) => { if (i !== q.answer) { wrongLen += l; wrongCount++; } });
  }
  const gap = correctLen / mcqTotal - wrongLen / wrongCount;
  console.log(`  [${lang}] a single longest option exists in ${mcqTotal - ties}/${mcqTotal}; it is correct ${longestWins} times  (${pct(longestWins, mcqTotal)} of all)`);
  console.log(`  [${lang}] of those, ${visibleWins} lead by ${VISIBLE_LEAD}+ chars — the ones a visitor could actually spot  (${pct(visibleWins, mcqTotal)})`);
  console.log(`  [${lang}] mean length: correct ${(correctLen / mcqTotal).toFixed(1)} chars, wrong ${(wrongLen / wrongCount).toFixed(1)} chars`);
  console.log(`  [${lang}] -> gap ${gap > 0 ? "+" : ""}${gap.toFixed(1)} chars${Math.abs(gap) > 3 ? "   TELL" : ""}`);
}
console.log();

// ---- 3. where the correct answer sits as written --------------------------
// The app shuffles, so this should not matter — but if the bank is lopsided
// AND a shuffle ever fails, this is what leaks.
console.log("CORRECT INDEX AS AUTHORED  (shuffled at runtime, so informational)");
const slots = [0, 0, 0, 0];
QUESTIONS.filter((q) => q.type === "mcq").forEach((q) => slots[q.answer]++);
console.log(`  ${slots.map((n, i) => `slot ${i}: ${n}`).join("   ")}\n`);

// ---- 4. does the runtime shuffle actually spread the answer? --------------
console.log("RUNTIME SHUFFLE  (10,000 deals of a 4-option question)");
function shuffle(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
const landed = [0, 0, 0, 0];
for (let n = 0; n < 10000; n++) {
  const order = shuffle([0, 1, 2, 3]);
  landed[order.indexOf(0)]++;
}
console.log(`  ${landed.map((n, i) => `pos ${i}: ${pct(n, 10000)}`).join("   ")}`);
const worst = Math.max(...landed.map((n) => Math.abs(n / 10000 - 0.25)));
console.log(`  -> worst deviation from 25%: ${(worst * 100).toFixed(1)} points${worst > 0.02 ? "   BIASED" : "   uniform"}\n`);

// ---- 5. giveaway distractors ---------------------------------------------
// A wrong option nobody would ever pick turns a 4-way choice into a 3-way.
console.log("SUSPICIOUS DISTRACTORS  (much shorter than the rest, or absolutes)");
const ABSOLUTES = /\b(never|always|all|none|impossible|every)\b/i;
// The Arabic side needs its own list: an absolute reads as a giveaway in
// either language, and the English regex cannot see these.
// The lookbehind matters: without it "تجميع" (collecting) matches "جميع".
const ABSOLUTES_AR = /(?<![ء-ي])(دائما|أبدا|مستحيل|جميع|كل شيء|لا شيء|فقط)/;
let flagged = 0;
for (const q of QUESTIONS) {
  if (q.type !== "mcq") continue;
  for (const lang of LANGS) {
    const choices = (q[lang] || q).choices;
    if (!choices) continue;
    choices.forEach((c, i) => {
      if (i === q.answer) return;
      const others = choices.filter((_, j) => j !== i).map((s) => s.length);
      const mean = others.reduce((a, b) => a + b, 0) / others.length;
      if (c.length < mean * 0.45 || ABSOLUTES.test(c) || ABSOLUTES_AR.test(c)) {
        console.log(`  [${lang}] "${c}"  in: ${(q[lang] || q).q.slice(0, 58)}`);
        flagged++;
      }
    });
  }
}
console.log(`  ${flagged} flagged\n`);
