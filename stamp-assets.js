// ============================================================
//  Puts a version on every stylesheet and script in every page:
//
//      <script src="app.js?v=8f21c">
//
//  Without it, a phone that has already visited keeps running the copy it
//  cached — GitHub Pages serves assets with a ten-minute cache, so a fix
//  pushed mid-event would not reach anyone already holding a phone. The
//  version changes with the content, so a new build is always fetched and
//  an unchanged one is still served from cache.
//
//      node stamp-assets.js          (run before deploying)
// ============================================================
const fs = require("node:fs");
const path = require("node:path");
const crypto = require("node:crypto");

const ROOT = __dirname;
const PAGES = ["index.html", "solo.html", "versus.html"].map((f) => path.join(ROOT, f));
const ASSET = /(<(?:script src|link rel="stylesheet" href)=")([\w.-]+\.(?:js|css))(\?v=[a-f0-9]+)?(")/g;

let stamped = 0;
for (const page of PAGES) {
let html;
try {
  html = fs.readFileSync(page, "utf8");
} catch {
  continue; // a page that is not built yet is not an error
}

html = html.replace(ASSET, (whole, open, file, _old, close) => {
  let body;
  try {
    body = fs.readFileSync(path.join(ROOT, file));
  } catch {
    return whole; // not one of ours; leave it exactly as it was
  }
  const v = crypto.createHash("sha1").update(body).digest("hex").slice(0, 8);
  stamped++;
  return `${open}${file}?v=${v}${close}`;
});

fs.writeFileSync(page, html, "utf8");
}
console.log(`stamped ${stamped} assets across ${PAGES.length} pages`);
