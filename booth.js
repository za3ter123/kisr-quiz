// ============================================================
//  Starts the whole booth with one command:
//
//    node booth.js          (or double-click booth.cmd)
//
//  1. the quiz server, which holds the one shared leaderboard
//  2. a public HTTPS tunnel, so phones can play over mobile data
//     without joining the venue WiFi
//  3. the QR sign, pointed at that public address
//
//  If the tunnel drops it comes back on a new address, so the sign is
//  rewritten and the displayed page reloads itself onto the new code.
//  Show qr.html fullscreen rather than printing it, and a reconnect
//  costs nobody anything.
// ============================================================
const { spawn, spawnSync } = require("node:child_process");
const fs = require("node:fs");
const path = require("node:path");

const PORT = Number(process.env.PORT) || 4173;
const CLOUDFLARED = [
  "C:/Program Files (x86)/cloudflared/cloudflared.exe",
  "C:/Program Files/cloudflared/cloudflared.exe",
].find((p) => fs.existsSync(p)) || "cloudflared";

const GH = process.platform === "win32" ? "gh.exe" : "gh";
const URL_RE = /https:\/\/[a-z0-9-]+\.trycloudflare\.com/;
let publicUrl = null;
let signOpened = false;

// ---------- the quiz server ----------
const server = spawn(process.execPath, [path.join(__dirname, "server.js")], {
  cwd: __dirname,
  env: { ...process.env, PORT: String(PORT) },
  stdio: "inherit",
});
server.on("exit", (code) => {
  console.log(`\n  Quiz server stopped (${code}). Shutting the booth down.`);
  process.exit(code ?? 0);
});

// ---------- the public tunnel ----------
// The permanently hosted copy of the game reads this file to find today's
// booth. Publishing it means one printed QR code can point at the permanent
// address forever and still reach the live, shared board.
const REPO = "za3ter123/kisr-quiz";
// The sign points here, not at the tunnel. This address never changes, so
// the code can be printed once; the site looks up today's booth by itself.
const SITE_URL = "https://za3ter123.github.io/kisr-quiz/";
function publishAddress(url) {
  const body = JSON.stringify({
    message: `booth is at ${url}`,
    content: Buffer.from(JSON.stringify({ url }, null, 2)).toString("base64"),
  });
  const read = spawnSync(GH, ["api", `repos/${REPO}/contents/backend.json`, "--jq", ".sha"],
    { encoding: "utf8" });
  const args = ["api", `repos/${REPO}/contents/backend.json`, "-X", "PUT", "--input", "-"];
  const payload = read.status === 0 && read.stdout.trim()
    ? JSON.stringify({ ...JSON.parse(body), sha: read.stdout.trim() })
    : body;
  const put = spawnSync(GH, args, { input: payload, encoding: "utf8" });
  console.log(put.status === 0
    ? `  Published this address for the permanent site.`
    : `  (could not publish the address: ${(put.stderr || "").trim().slice(0, 80)})`);
}

function writeSign(url) {
  const done = spawnSync(process.execPath, [path.join(__dirname, "make-qr.js"), url], {
    cwd: __dirname,
    encoding: "utf8",
  });
  process.stdout.write(done.stdout || "");
}

function startTunnel() {
  const tunnel = spawn(CLOUDFLARED, ["tunnel", "--url", `http://localhost:${PORT}`], {
    cwd: __dirname,
  });

  // cloudflared announces the address on stderr, not stdout.
  const watch = (chunk) => {
    const found = String(chunk).match(URL_RE);
    if (!found || found[0] === publicUrl) return;
    const first = publicUrl === null && !signOpened;
    publicUrl = found[0];
    publishAddress(publicUrl);
    if (first) writeSign(SITE_URL);
    console.log(`  Visitors scan:   ${SITE_URL}`);
    console.log(`  This booth:      ${publicUrl}`);
    console.log(`  Show qr.html fullscreen, or print it once — it does not change.\n`);
    // Only on the first connect. A reconnect rewrites the same file and
    // the already-open sign reloads itself.
    if (first) {
      signOpened = true;
      spawn("cmd", ["/c", "start", "", path.join(__dirname, "qr.html")], { detached: true });
    }
  };
  tunnel.stdout.on("data", watch);
  tunnel.stderr.on("data", watch);

  tunnel.on("exit", () => {
    console.log("  Tunnel dropped — reconnecting, the sign will update itself.");
    publicUrl = null;
    setTimeout(startTunnel, 2000);
  });

  return tunnel;
}

let tunnel = startTunnel();

const shutdown = () => {
  try { tunnel.kill(); } catch { /* already gone */ }
  try { server.kill(); } catch { /* already gone */ }
  process.exit(0);
};
process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
