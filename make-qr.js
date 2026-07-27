// ============================================================
//  Builds the booth QR sign.
//
//    node make-qr.js                  -> uses this laptop's WiFi address
//    node make-qr.js https://your.url -> uses whatever URL you pass
//
//  Writes qr.svg and qr.html. Open qr.html and print it, or just show
//  it fullscreen on a screen at the booth for people to scan.
// ============================================================
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { toSvg, toPng } = require("./qr.js");

const PORT = Number(process.env.PORT) || 4173;

// Docker, WSL, Hyper-V and VPN adapters all look like real networks to Node,
// and none of them are reachable from a visitor's phone. Filter by adapter
// name, then rank what's left by how likely it is to be the actual WiFi.
const VIRTUAL_ADAPTER = /vEthernet|WSL|Docker|Hyper-V|VirtualBox|VMware|Loopback|Tailscale|ZeroTier|Bluetooth/i;

function candidateAddresses() {
  const found = [];
  for (const [name, addrs] of Object.entries(os.networkInterfaces())) {
    if (VIRTUAL_ADAPTER.test(name)) continue;
    for (const a of addrs || []) {
      if (a.family !== "IPv4" || a.internal) continue;
      if (a.address.startsWith("169.254.") || a.address.startsWith("100.")) continue;
      found.push({ name, ip: a.address });
    }
  }
  const rank = (ip) => (ip.startsWith("192.168.") ? 0 : ip.startsWith("10.") ? 1 : 2);
  return found.sort((a, b) => rank(a.ip) - rank(b.ip));
}

function lanUrl() {
  const candidates = candidateAddresses();
  if (!candidates.length) {
    console.error("No network address found. Pass the URL directly:  node make-qr.js http://<ip>:4173");
    process.exit(1);
  }
  if (candidates.length > 1) {
    console.log("\n  Other addresses on this laptop, if the QR doesn't reach:");
    candidates.slice(1).forEach((c) => console.log(`    http://${c.ip}:${PORT}   (${c.name})`));
  }
  return `http://${candidates[0].ip}:${PORT}`;
}

const url = process.argv[2] || lanUrl();
// A LAN address only works for phones on the booth's own WiFi. A public
// URL works from anywhere, including a visitor's mobile data.
const isLan = !process.argv[2];
const svg = toSvg(url);
fs.writeFileSync(path.join(__dirname, "qr.svg"), svg, "utf8");
fs.writeFileSync(path.join(__dirname, "qr.png"), toPng(url));

// The sign borrows the game's own theme, so the thing people scan and the
// thing they land on look like one piece. Same file the app reads.
const FONT_SETS = [
  ["Poppins", "Cairo"], ["IBM Plex Sans", "IBM Plex Sans Arabic"],
  ["Space Grotesk", "Tajawal"], ["Sora", "Almarai"],
];
let look = { theme: "kisr", font: 0, bg: "grid" };
try {
  const saved = JSON.parse(fs.readFileSync(path.join(__dirname, "data", "look.json"), "utf8"));
  if (saved && typeof saved.theme === "string") look = saved;
} catch { /* no look chosen: the sign uses the institute's colours */ }
const [latin, arabic] = FONT_SETS[look.font] || FONT_SETS[0];

const MARK = `<svg class="mark" viewBox="0 0 64 64" aria-hidden="true">
      <path d="M32 6 L54 20 V44 L32 58 L10 44 V20 Z" fill="none" stroke="currentColor"
            stroke-width="2.5" stroke-linejoin="round"/>
      <path d="M32 18c-6 5-9 9-9 14a9 9 0 0018 0c0-5-3-9-9-14z" fill="currentColor" opacity=".85"/>
      <path d="M32 46v-9" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"/>
    </svg>`;

const page = `<!DOCTYPE html>
<html lang="ar" dir="rtl" data-theme="${look.theme}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<!-- The address on this sign is permanent, so nothing here needs to
     refresh. Print it once, or show it fullscreen; both work all day. -->
<title>KISR Quiz — QR</title>
<link rel="stylesheet" href="fonts.css">
<link rel="stylesheet" href="themes.css">
<style>
  @page { size: A4; margin: 12mm; }
  * { box-sizing: border-box; }

  /* Same variables the game uses, so the sign changes colour with it. */
  html {
    --sans: "${latin}", "${arabic}", sans-serif;
    --sans-ar: "${arabic}", "${latin}", sans-serif;
  }
  body {
    margin: 0;
    min-height: 100vh;
    display: flex;
    align-items: center;
    justify-content: center;
    font-family: var(--sans-ar);
    background: var(--ink-900);
    color: var(--paper);
  }
  .sign { text-align: center; padding: 40px; max-width: 700px; }

  .mark { width: 62px; height: 62px; color: var(--accent); }

  h1 { font-size: 46px; margin: 10px 0 4px; letter-spacing: -.01em; }
  h2 {
    font-family: var(--sans);
    font-size: 24px;
    font-weight: 500;
    color: var(--muted);
    margin: 0 0 34px;
  }

  /* The code itself stays black on white whatever the theme — scanners
     want the contrast, and a tinted code is a code that fails at arm's
     length. The tray around it carries the colour instead. */
  .qr {
    width: 372px;
    padding: 16px;
    margin: 0 auto;
    background: var(--ink-800);
    border: 1px solid var(--hair-strong);
    border-radius: 26px;
  }
  .qr-plate {
    padding: 16px;
    background: #fff;
    border-radius: 14px;
  }
  .qr svg { width: 100%; height: 100%; display: block; }

  .call { font-size: 30px; font-weight: 700; margin: 30px 0 4px; }
  .call-en {
    font-family: var(--sans);
    font-size: 21px;
    font-weight: 500;
    color: var(--muted);
    margin: 0 0 22px;
  }
  .url {
    display: inline-block;
    direction: ltr;
    font-size: 18px;
    font-family: ui-monospace, Consolas, monospace;
    color: var(--accent);
    background: var(--ink-800);
    border: 1px solid var(--hair);
    padding: 10px 20px;
    border-radius: 10px;
  }

  /* Ink on paper: themes with a dark page would eat a whole cartridge. */
  @media print {
    body { background: #fff; color: #000; }
    h2, .call-en { color: #444; }
    .mark { color: #000; }
    .qr { background: #fff; border: 2px solid #000; }
    .qr-plate { padding: 0; }
    .url { color: #000; background: #fff; border-color: #000; }
  }
</style>
</head>
<body>
  <div class="sign">
    ${MARK}
    <h1>تحدي الاستدامة</h1>
    <h2>Sustainability Challenge</h2>
    <div class="qr"><div class="qr-plate">${svg}</div></div>
    <p class="call">صوّر الرمز بكاميرا تلفونك والعب</p>
    <p class="call-en">Scan with your phone camera to play</p>
    <span class="url">${url}</span>
  </div>
</body>
</html>
`;

fs.writeFileSync(path.join(__dirname, "qr.html"), page, "utf8");

console.log(`\n  QR points at:  ${url}`);
console.log(`  Sign written:  qr.html   (open it, then print or show fullscreen)`);
console.log(`  Raw QR:        qr.svg\n`);
console.log(isLan
  ? `  Phones must be on the same WiFi as this laptop.\n`
  : `  Public URL — phones can use mobile data, no WiFi needed.\n`);
