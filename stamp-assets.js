// ============================================================
//  Puts a version on every stylesheet and script in index.html:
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
const INDEX = path.join(ROOT, "index.html");
const ASSET = /(<(?:script src|link rel="stylesheet" href)=")([\w.-]+\.(?:js|css))(\?v=[a-f0-9]+)?(")/g;

let html = fs.readFileSync(INDEX, "utf8");
let stamped = 0;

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

fs.writeFileSync(INDEX, html, "utf8");
console.log(`stamped ${stamped} assets in index.html`);
