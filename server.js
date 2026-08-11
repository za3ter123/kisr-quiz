// ============================================================
//  Booth server — serves the game AND holds the shared leaderboard.
//  Zero dependencies. Run it on the booth laptop:  node server.js
//  Phones on the same WiFi hit http://<laptop-ip>:4173
// ============================================================
const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");
const backup = require("./backup.js");

const PORT = Number(process.env.PORT) || 4173;
const ROOT = __dirname;
const DATA_FILE = path.join(ROOT, "data", "scores.json");
const LOOK_FILE = path.join(ROOT, "data", "look.json");
const MAX_NAME_LEN = 24;

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon",
  ".woff2": "font/woff2",
};

// ---------- storage ----------
// { reserved: { "lowercased name": timestamp }, scores: [ entry, ... ] }
function readData() {
  try {
    const raw = JSON.parse(fs.readFileSync(DATA_FILE, "utf8"));
    const scores = Array.isArray(raw.scores) ? raw.scores : [];
    scores.forEach((e) => { if (e.level && !e.mode) e.mode = "solo"; }); // legacy rehearsal data predates modes
    return {
      reserved: raw.reserved && typeof raw.reserved === "object" ? raw.reserved : {},
      scores,
    };
  } catch {
    return { reserved: {}, scores: [] };
  }
}

function writeData(data) {
  fs.mkdirSync(path.dirname(DATA_FILE), { recursive: true });
  const tmp = DATA_FILE + ".tmp";
  fs.writeFileSync(tmp, JSON.stringify(data, null, 2), "utf8");
  fs.renameSync(tmp, DATA_FILE); // atomic, so a crash mid-write can't corrupt the board

  // Then send a copy to GitHub, so losing the laptop does not lose the day.
  // Deliberately fire-and-forget: nobody's round waits on the network.
  backup.schedule((r) => {
    if (r && r.ok && r.created) console.log(`\n  Backup started: ${r.url}\n`);
    else if (r && !r.ok) console.log(`  (backup skipped: ${r.why})`);
  });
}

const MODES = ["solo", "versus"];
const cleanMode = (v) => (MODES.includes(String(v)) ? String(v) : "solo");

// Names are claimed per mode, so one visitor can play both boards.
const key = (mode, name) =>
  cleanMode(mode) + "|" + String(name).trim().toLowerCase().replace(/\s+/g, " ");

function cleanName(raw) {
  const name = String(raw == null ? "" : raw).trim().replace(/\s+/g, " ");
  if (!name) return { error: "empty" };
  if (name.length > MAX_NAME_LEN) return { error: "too_long" };
  return { name };
}

// Highest score wins; a tie goes to whoever answered fastest.
function sortScores(scores) {
  return scores.slice().sort((a, b) =>
    b.score - a.score ||
    (a.timeMs ?? Infinity) - (b.timeMs ?? Infinity) ||
    a.ts - b.ts);
}

// The chosen theme/font/background, kept on the server so every phone gets
// it — not just the laptop it was picked on.
function readLook() {
  try {
    const raw = JSON.parse(fs.readFileSync(LOOK_FILE, "utf8"));
    if (raw && typeof raw.theme === "string") return raw;
  } catch { /* no look chosen yet */ }
  return null;
}

// ---------- api ----------
function readBody(req) {
  return new Promise((resolve, reject) => {
    let body = "";
    req.setEncoding("utf8"); // decodes across chunk boundaries, so Arabic names can't split mid-character
    req.on("data", (chunk) => {
      body += chunk;
      if (body.length > 4096) reject(new Error("payload too large"));
    });
    req.on("end", () => {
      try {
        resolve(body ? JSON.parse(body) : {});
      } catch {
        reject(new Error("bad json"));
      }
    });
    req.on("error", reject);
  });
}

function sendJson(res, status, payload) {
  const body = JSON.stringify(payload);
  res.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
    // The permanently hosted copy of the game lives on another origin and
    // has to reach this board, so reads and score posts are open.
    "Access-Control-Allow-Origin": "*",
  });
  res.end(body);
}

// Wiping a board is not something a stranger gets to do. Blocking by origin
// was wrong — it locked out the admin using the hosted copy too. The PIN
// lives here on the booth instead, never in the page source, so knowing it
// is the thing that grants it rather than which address you came from.
const PIN_FILE = path.join(ROOT, "data", "admin.json");
const DESTRUCTIVE = ["/api/reset", "/api/delete"];

function adminPin() {
  try {
    const saved = JSON.parse(fs.readFileSync(PIN_FILE, "utf8"));
    if (saved && typeof saved.pin === "string" && saved.pin) return saved.pin;
  } catch { /* fall through to the default below */ }
  return "1234";
}

async function handleApi(req, res, url) {
  const route = url.pathname;

  // Browsers ask permission before a cross-site POST; answer once here.
  if (req.method === "OPTIONS") {
    res.writeHead(204, {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
      "Access-Control-Max-Age": "86400",
    });
    return res.end();
  }

  // Lets the panel check a PIN without having to destroy something to find
  // out whether it was right.
  if (route === "/api/admin-check" && req.method === "POST") {
    const body = await readBody(req);
    return sendJson(res, 200, { ok: String(body.pin || "") === adminPin() });
  }

  if (DESTRUCTIVE.includes(route)) {
    const body = await readBody(req);
    if (String(body.pin || "") !== adminPin()) {
      return sendJson(res, 403, { ok: false, reason: "bad_pin" });
    }
    req.adminBody = body; // already consumed; hand it to the route below
  }

  if (route === "/api/leaderboard" && req.method === "GET") {
    const data = readData();
    const mode = cleanMode(url.searchParams.get("mode"));
    const ranked = sortScores(data.scores.filter((e) => e.mode === mode));
    // Visitors see a top ten; the admin needs the whole board to delete from.
    const limit = url.searchParams.get("all") === "1" ? ranked.length : 10;
    return sendJson(res, 200, {
      mode,
      top: ranked.slice(0, limit),
      count: ranked.length,
      allCount: data.scores.length,
    });
  }

  // Reserves a name so two visitors can't end up on the board twice.
  // Versus team names are not reserved at all — see /api/score below.
  if (route === "/api/reserve" && req.method === "POST") {
    const body = await readBody(req);
    const { name, error } = cleanName(body.name);
    if (error) return sendJson(res, 400, { ok: false, reason: error });

    const mode = cleanMode(body.mode);
    if (mode === "versus") return sendJson(res, 200, { ok: true, name });

    const data = readData();
    if (key(mode, name) in data.reserved) return sendJson(res, 409, { ok: false, reason: "taken" });

    data.reserved[key(mode, name)] = Date.now();
    writeData(data);
    return sendJson(res, 200, { ok: true, name });
  }

  if (route === "/api/score" && req.method === "POST") {
    const body = await readBody(req);
    const { name, error } = cleanName(body.name);
    if (error) return sendJson(res, 400, { ok: false, reason: error });

    const mode = cleanMode(body.mode);
    const data = readData();
    // Solo: a finished game wins the name outright, even if the reserve call
    // was lost. Versus: the same two teams play round after round at a booth,
    // so every game they finish is its own row rather than a name clash.
    if (mode !== "versus" && data.scores.some((e) => key(e.mode, e.name) === key(mode, name))) {
      return sendJson(res, 409, { ok: false, reason: "taken" });
    }

    const entry = {
      name,
      score: Number(body.score) || 0,
      outOf: Number(body.outOf) || 0,
      correct: Number(body.correct) || 0,
      total: Number(body.total) || 0,
      timeMs: Number(body.timeMs) || 0,
      mode,
      ts: Date.now(),
    };
    data.reserved[key(mode, name)] = entry.ts;
    data.scores.push(entry);
    writeData(data);

    const ranked = sortScores(data.scores.filter((e) => e.mode === mode));
    const rank = ranked.findIndex((e) => e.ts === entry.ts) + 1;
    return sendJson(res, 200, { ok: true, rank, top: ranked.slice(0, 10) });
  }

  if (route === "/api/look" && req.method === "GET") {
    return sendJson(res, 200, readLook() || {});
  }

  if (route === "/api/look" && req.method === "POST") {
    const body = await readBody(req);
    const look = {
      theme: String(body.theme || "kisr"),
      font: Number(body.font) || 0,
      bg: String(body.bg || "grid"),
    };
    fs.mkdirSync(path.dirname(LOOK_FILE), { recursive: true });
    fs.writeFileSync(LOOK_FILE, JSON.stringify(look, null, 2), "utf8");
    return sendJson(res, 200, { ok: true, look });
  }

  // Clearing one board must not touch the other — each mode has its own
  // giveaway, so solo can be wiped between sessions while versus stands.
  if (route === "/api/reset" && req.method === "POST") {
    const body = req.adminBody;
    if (!body.mode) {
      writeData({ reserved: {}, scores: [] });
      return sendJson(res, 200, { ok: true, cleared: "all" });
    }
    const mode = cleanMode(body.mode);
    const data = readData();
    data.scores = data.scores.filter((e) => e.mode !== mode);
    for (const k of Object.keys(data.reserved)) {
      if (k.startsWith(mode + "|")) delete data.reserved[k];
    }
    writeData(data);
    return sendJson(res, 200, { ok: true, cleared: mode });
  }

  // Removing one person also frees their name, so a misspelled entry can be
  // deleted and the same visitor can play again.
  if (route === "/api/delete" && req.method === "POST") {
    const body = req.adminBody;
    const mode = cleanMode(body.mode);
    const slot = key(mode, body.name || "");
    const data = readData();
    const before = data.scores.length;
    data.scores = data.scores.filter((e) => key(e.mode, e.name) !== slot);
    delete data.reserved[slot];
    writeData(data);
    return sendJson(res, 200, { ok: true, removed: before - data.scores.length });
  }

  if (route === "/api/export.csv" && req.method === "GET") {
    // Grouped by mode, each mode ranked from 1 — one winner per board.
    const scores = readData().scores;
    const ranked = MODES.flatMap((md) => sortScores(scores.filter((e) => e.mode === md)));
    const header = "mode,rank,name,score,outOf,correct,questions,seconds,timestamp";
    const seen = {};
    const rows = ranked.map((e) =>
      [e.mode, (seen[e.mode] = (seen[e.mode] || 0) + 1),
       `"${e.name.replace(/"/g, '""')}"`, e.score, e.outOf ?? "", e.correct, e.total,
       ((e.timeMs || 0) / 1000).toFixed(1),
       new Date(e.ts).toISOString()].join(","));
    res.writeHead(200, {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="kisr-quiz-scores.csv"',
    });
    return res.end("﻿" + [header, ...rows].join("\n"));
  }

  return sendJson(res, 404, { ok: false, reason: "unknown_route" });
}

// ---------- static ----------
function serveStatic(req, res, url) {
  const rel = url.pathname === "/" ? "index.html" : decodeURIComponent(url.pathname).replace(/^\/+/, "");
  const filePath = path.join(ROOT, rel);

  // Never serve anything outside the project folder.
  if (!filePath.startsWith(ROOT + path.sep) && filePath !== path.join(ROOT, "index.html")) {
    res.writeHead(403).end("Forbidden");
    return;
  }

  // The look is injected into every page, not just the entry one — the two
  // games have their own pages now, and a visitor can land straight on either.
  if (path.extname(filePath) === ".html") {
    const look = readLook();
    fs.readFile(filePath, "utf8", (err, html) => {
      if (err) { res.writeHead(404).end("Not found"); return; }
      const inject = look
        ? "<script>window.__LOOK=" + JSON.stringify(look) + "</script>"
        : "";
      res.writeHead(200, { "Content-Type": MIME[".html"], "Cache-Control": "no-cache" });
      res.end(html.replace("</head>", inject + "</head>"));
    });
    return;
  }

  fs.readFile(filePath, (err, buf) => {
    if (err) {
      res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" }).end("Not found");
      return;
    }
    res.writeHead(200, {
      "Content-Type": MIME[path.extname(filePath).toLowerCase()] || "application/octet-stream",
      "Cache-Control": "no-cache",
    });
    res.end(buf);
  });
}

// ---------- server ----------
const server = http.createServer((req, res) => {
  const url = new URL(req.url, `http://${req.headers.host || "localhost"}`);
  if (url.pathname.startsWith("/api/")) {
    handleApi(req, res, url).catch((err) => sendJson(res, 400, { ok: false, reason: err.message }));
    return;
  }
  serveStatic(req, res, url);
});

server.listen(PORT, "0.0.0.0", () => {
  const nets = require("node:os").networkInterfaces();
  const lan = Object.values(nets).flat()
    .filter((n) => n && n.family === "IPv4" && !n.internal)
    .map((n) => n.address);

  console.log(`\n  KISR quiz booth server\n`);
  console.log(`  On this laptop:  http://localhost:${PORT}`);
  lan.forEach((ip) => console.log(`  On phones:       http://${ip}:${PORT}`));
  console.log(`\n  Scores file:     ${DATA_FILE}`);

  // A laptop that lost its scores folder pulls the last saved board back
  // down rather than opening the booth on an empty leaderboard.
  const ref = backup.readRef();
  if (ref) console.log(`  Permanent copy:  ${ref.url}`);
  if (!fs.existsSync(DATA_FILE) && ref) {
    backup.restore().then((r) => {
      console.log(r.ok
        ? `  Restored the board from the permanent copy.`
        : `  (nothing restored: ${r.why})`);
    });
  }
  console.log(`  Stop with Ctrl+C\n`);
});
