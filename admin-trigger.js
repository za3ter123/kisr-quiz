// ============================================================
//  Changes what you type into the name box to open the admin panel.
//
//      node admin-trigger.js "you@example.com"
//
//  It writes the fingerprint into app.js rather than the address itself,
//  so the site can be published without handing your email to scrapers.
//  Not a password: anything the browser can check, a determined person can
//  work out. Clearing a board is refused by the server unless the request
//  comes from the booth, and that is the part that actually protects it.
// ============================================================
const fs = require("node:fs");
const path = require("node:path");

const value = (process.argv[2] || "").trim().toLowerCase();
if (!value) {
  console.log('usage: node admin-trigger.js "you@example.com"');
  process.exit(1);
}

function fingerprint(s) {
  let h1 = 0x811c9dc5, h2 = 5381;
  for (let i = 0; i < s.length; i++) {
    h1 = ((h1 ^ s.charCodeAt(i)) * 0x01000193) >>> 0;
    h2 = ((h2 * 33) ^ s.charCodeAt(i)) >>> 0;
  }
  return h1.toString(16).padStart(8, "0") + h2.toString(16).padStart(8, "0");
}

const APP = path.join(__dirname, "app.js");
const hash = fingerprint(value);
const src = fs.readFileSync(APP, "utf8");
const next = src.replace(/adminHash: "[a-f0-9]*"/, `adminHash: "${hash}"`);

if (next === src) {
  console.log("could not find adminHash in app.js — was it renamed?");
  process.exit(1);
}
fs.writeFileSync(APP, next, "utf8");
console.log(`admin trigger set. Type this into the name box: ${value}`);
console.log(`(stored as ${hash}; the address itself is not in the file)`);
