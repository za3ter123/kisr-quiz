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
    writeSign(publicUrl);
    console.log(`  Booth is live at ${publicUrl}`);
    console.log(`  Show qr.html fullscreen for visitors to scan.\n`);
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
