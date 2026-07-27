// Measures how guessable the bank is WITHOUT knowing any sustainability.
// A visitor who never read the booth should score near chance. Anything
// that beats chance is a tell we are handing them for free.
const fs = require("fs");
const src = fs.readFileSync("C:/Users/Win/projects/kisr-quiz/questions.js", "utf8");
const QUESTIONS = new Function(src + "; return QUESTIONS;")();

const LEVELS = ["easy", "medium", "hard"];
const pct = (n, d) => (d ? (100 * n / d).toFixed(0) + "%" : "—");

console.log(`bank: ${QUESTIONS.length} questions\n`);

// ---- 1. true/false balance -------------------------------------------------
// If most answers are True, "always say True" beats reading the question.
console.log("TRUE/FALSE BALANCE  (want close to 50/50)");
for (const lv of LEVELS) {
  const tf = QUESTIONS.filter((q) => q.type === "tf" && q.difficulty === lv);
  const yes = tf.filter((q) => q.answer === true).length;
  console.log(`  ${lv.padEnd(7)} ${tf.length} questions, ${yes} true / ${tf.length - yes} false  (${pct(yes, tf.length)} true)`);
}
const allTf = QUESTIONS.filter((q) => q.type === "tf");
const allYes = allTf.filter((q) => q.answer === true).length;
console.log(`  OVERALL ${allTf.length} questions, ${pct(allYes, allTf.length)} true`);
console.log(`  -> always guessing "true" scores ${pct(allYes, allTf.length)}\n`);

// ---- 2. is the right answer the longest one? ------------------------------
// The oldest trick in multiple choice: pick the wordiest option.
console.log("LONGEST-OPTION TELL  (want about 25%, chance for 4 options)");
// Only a CLEAR longest option is a tell. If two options tie for longest,
// picking "the long one" does not tell you which, so that is not a leak.
let longestWins = 0, ties = 0, mcqTotal = 0, correctLen = 0, wrongLen = 0, wrongCount = 0;
for (const q of QUESTIONS) {
  if (q.type !== "mcq") continue;
  const choices = q.en ? q.en.choices : q.choices;
  mcqTotal++;
  const lens = choices.map((c) => c.length);
  const max = Math.max(...lens);
  const atMax = lens.filter((l) => l === max).length;
  if (atMax > 1) ties++;
  else if (lens[q.answer] === max) longestWins++;
  correctLen += lens[q.answer];
  lens.forEach((l, i) => { if (i !== q.answer) { wrongLen += l; wrongCount++; } });
}
console.log(`  a single longest option exists in ${mcqTotal - ties}/${mcqTotal}; it is correct ${longestWins} times  (${pct(longestWins, mcqTotal)} of all)`);
console.log(`  mean length: correct ${(correctLen / mcqTotal).toFixed(1)} chars, wrong ${(wrongLen / wrongCount).toFixed(1)} chars`);
const gap = correctLen / mcqTotal - wrongLen / wrongCount;
console.log(`  -> gap ${gap > 0 ? "+" : ""}${gap.toFixed(1)} chars${Math.abs(gap) > 3 ? "   TELL" : ""}\n`);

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
let flagged = 0;
for (const q of QUESTIONS) {
  if (q.type !== "mcq") continue;
  const choices = q.en ? q.en.choices : q.choices;
  choices.forEach((c, i) => {
    if (i === q.answer) return;
    const others = choices.filter((_, j) => j !== i).map((s) => s.length);
    const mean = others.reduce((a, b) => a + b, 0) / others.length;
    if (c.length < mean * 0.45 || ABSOLUTES.test(c)) {
      console.log(`  "${c}"  in: ${(q.en ? q.en.q : q.q).slice(0, 58)}`);
      flagged++;
    }
  });
}
console.log(`  ${flagged} flagged\n`);
