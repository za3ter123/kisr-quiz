// ============================================================
//  Writes the chosen look into index.html so a static deploy paints the
//  right theme on the very first frame, with no flash of the default.
//  Run before deploying:  node bake-look.js
//  The booth server still overrides this at request time, and the app
//  still checks /api/look, so a look changed after deploy is not lost.
// ============================================================
const fs = require("fs");
const path = require("path");

const ROOT = __dirname;
const INDEX = path.join(ROOT, "index.html");
const MARK_OPEN = "<!-- baked-look -->";
const MARK_CLOSE = "<!-- /baked-look -->";

let look = { theme: "kisr", font: 0, bg: "grid" };
try {
  const saved = JSON.parse(fs.readFileSync(path.join(ROOT, "data", "look.json"), "utf8"));
  if (saved && typeof saved.theme === "string") look = saved;
} catch {
  console.log("no data/look.json — baking the default look");
}

const block = `${MARK_OPEN}<script>window.__LOOK=${JSON.stringify(look)}</script>${MARK_CLOSE}`;
let html = fs.readFileSync(INDEX, "utf8");

html = html.includes(MARK_OPEN)
  ? html.replace(new RegExp(MARK_OPEN + "[\\s\\S]*?" + MARK_CLOSE), block)
  : html.replace("</head>", `  ${block}\n</head>`);

fs.writeFileSync(INDEX, html, "utf8");
console.log("baked into index.html:", JSON.stringify(look));
