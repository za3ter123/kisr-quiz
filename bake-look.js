// ============================================================
//  Writes the chosen look into every page so a static deploy paints the
//  right theme on the very first frame, with no flash of the default.
//  Run before deploying:  node bake-look.js
//  The booth server still overrides this at request time, and the app
//  still checks /api/look, so a look changed after deploy is not lost.
// ============================================================
const fs = require("fs");
const path = require("path");

const ROOT = __dirname;
const PAGES = ["index.html", "solo.html", "versus.html"].map((f) => path.join(ROOT, f));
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
for (const page of PAGES) {
  let html;
  try {
    html = fs.readFileSync(page, "utf8");
  } catch {
    continue; // a page that has not been built yet is not an error
  }
  html = html.includes(MARK_OPEN)
    ? html.replace(new RegExp(MARK_OPEN + "[\\s\\S]*?" + MARK_CLOSE), block)
    : html.replace("</head>", `  ${block}\n</head>`);
  fs.writeFileSync(page, html, "utf8");
  console.log("baked into", path.basename(page) + ":", JSON.stringify(look));
}
