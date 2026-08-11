// Measures the two-team board the way audit-questions.js measures the solo
// bank — but the failure modes are different, because every question here is
// open-answer and a host has to adjudicate it out loud.
//
// What actually goes wrong on a Seen Jeem board:
//   a 600 that is not harder than the 200 above it, a question that contains
//   its own answer, and an answer so broad the host cannot tell whether the
//   team got it. None of those show up in the solo bank's statistics.
//
// Pass a path to audit a candidate bank before it replaces the live one.
const fs = require("fs");

const FILE = process.argv[2] || __dirname + "/packs.js";
const src = fs.readFileSync(FILE, "utf8");
const PACKS = new Function(src + "; return PACKS;")();

const TIERS = [200, 400, 600];
const pct = (n, d) => (d ? (100 * n / d).toFixed(0) + "%" : "—");

// Arabic prefixes that ride on the front of a word. Stripping them is what
// lets «المسجد» match «مسجد» when we look for a question stating its answer.
const STOP = new Set([
  "ما", "من", "في", "أي", "هذا", "هذه", "هو", "هي", "التالي", "اسم", "كم",
  "أين", "متى", "كيف", "التي", "الذي", "على", "عن", "إلى", "دولة", "بلد",
  "وما", "وهو", "يُعد", "يعد", "أو", "يقع", "اسمها", "شعارها", "لها",
]);

const norm = (s) => String(s)
  .replace(/[ً-ْـ]/g, "")          // harakat and tatweel
  .replace(/[أإآ]/g, "ا").replace(/ى/g, "ي").replace(/ة/g, "ه")
  .replace(/[^\p{L}\p{N}\s]/gu, " ")
  .toLowerCase();

const words = (s) => norm(s).split(/\s+/)
  .map((w) => w.replace(/^(ال|وال|بال|كال|فال|لل)/, ""))
  .filter((w) => w.length > 2 && !STOP.has(w));

let selfAnswering = 0, vague = 0, totalQ = 0;
const tierRows = [];

console.log(`board: ${PACKS.length} packs, ` +
  `${PACKS.reduce((n, p) => n + p.questions.length, 0)} questions\n`);

console.log("TIER BALANCE  (a board deals one question per tier, so a pack");
console.log("               wants the same number at 200 / 400 / 600)");
for (const p of PACKS) {
  const n = TIERS.map((t) => p.questions.filter((q) => q.points === t).length);
  const flag = Math.max(...n) - Math.min(...n) >= 2 ? "  <- lopsided" : "";
  if (flag) tierRows.push(p.id);
  console.log(`  ${p.id.padEnd(16)} 200:${n[0]}  400:${n[1]}  600:${n[2]}${flag}`);
}

// Only a verbatim hit counts. Testing for any shared word instead flags
// «ما البحر الذي…» / «البحر المتوسط», where the repeated noun is the class
// of thing being asked about and the team still has to supply the name —
// noise that buries the one real giveaway.
console.log("\nQUESTION STATES ITS OWN ANSWER  (a team reads it off the card)");
for (const p of PACKS) {
  for (const q of p.questions) {
    totalQ++;
    for (const lang of ["ar", "en"]) {
      if (!q[lang]) continue;
      const qn = " " + norm(q[lang].q).replace(/\s+/g, " ") + " ";
      // Split on / first: several answers carry both scripts («أبل / Apple»).
      for (const part of String(q[lang].a).split("/")) {
        const an = norm(part).replace(/\s+/g, " ").trim();
        const bare = an.replace(/^(ال|the) /, "");
        if (bare.length < 4) continue;
        if (qn.includes(" " + bare + " ")) {
          selfAnswering++;
          console.log(`  [${lang}] ${p.id} ${q.points}  question contains «${part.trim()}»`);
          console.log(`        Q: ${q[lang].q}`);
          console.log(`        A: ${q[lang].a}`);
          break;
        }
      }
    }
  }
}
if (!selfAnswering) console.log("  none");

// An open answer has to be a thing a host can mark right or wrong in one
// breath: a name, a number, a place. Once it becomes a sentence, two teams
// will each say something defensible and the host is refereeing an essay.
console.log("\nANSWER IS A DESCRIPTION, NOT A NAME  (host cannot adjudicate)");
const LIMIT = 4;
for (const p of PACKS) {
  for (const q of p.questions) {
    // A parenthetical is a note to the host — «(وليست سيدني)», the other two
    // South African capitals — not part of what the team has to say.
    const answer = String(q.ar.a).replace(/\([^)]*\)/g, " ");
    const n = norm(answer).trim().split(/\s+/).filter(Boolean).length;
    if (n > LIMIT) {
      vague++;
      console.log(`  ${p.id} ${q.points}  ${n} words`);
      console.log(`        Q: ${q.ar.q}`);
      console.log(`        A: ${q.ar.a}`);
    }
  }
}
if (!vague) console.log("  none");

console.log("\nIDENTICAL PROMPTS  (fine for a picture round, a smell elsewhere)");
for (const p of PACKS) {
  const seen = {};
  for (const q of p.questions) (seen[q.ar.q] ??= []).push(q.points);
  for (const [text, pts] of Object.entries(seen)) {
    if (pts.length < 2) continue;
    const pics = p.questions.filter((q) => q.ar.q === text && q.media).length;
    const kind = pics === pts.length ? "picture round" : "NOT all pictures";
    console.log(`  ${p.id.padEnd(16)} x${pts.length}  (${kind})  «${text.slice(0, 46)}»`);
  }
}

console.log(`\nSUMMARY  ${totalQ} questions  |  ` +
  `${selfAnswering} self-answering  |  ${vague} un-adjudicable  |  ` +
  `${tierRows.length} lopsided pack(s)${tierRows.length ? ": " + tierRows.join(", ") : ""}`);
console.log(`         ${pct(selfAnswering + vague, totalQ)} of the board needs a rewrite`);
