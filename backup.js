// ============================================================
//  Keeps a permanent copy of the leaderboard on GitHub, so the scores
//  survive the laptop: a crash, a reformat, a stolen bag, an accidental
//  "clear all". Every save is a new revision, so nothing is ever really
//  gone — you can read any earlier version back out of the gist history.
//
//  It uses a SECRET gist, not the public repo. Visitors' names do not
//  belong in a public, search-indexed place.
//
//  Needs the GitHub CLI signed in (`gh auth status`). If it is missing or
//  offline the booth carries on exactly as before — this is a safety net,
//  never something the game waits on.
// ============================================================
const { spawn } = require("node:child_process");
const fs = require("node:fs");
const path = require("node:path");

const ROOT = __dirname;
const DATA_FILE = path.join(ROOT, "data", "scores.json");
const REF_FILE = path.join(ROOT, "data", "backup.json");
const FILENAME = "kisr-quiz-scores.json";
const DEBOUNCE_MS = 8000;

// Windows resolves a bare "gh" to gh.exe, so no shell is needed — and not
// using one keeps the JSON payload out of any command line.
const GH = process.platform === "win32" ? "gh.exe" : "gh";

const gh = (args, input) => new Promise((resolve) => {
  const proc = spawn(GH, args);
  let out = "", err = "";
  proc.stdout.on("data", (d) => (out += d));
  proc.stderr.on("data", (d) => (err += d));
  proc.on("error", () => resolve({ ok: false, out: "", err: "gh not installed" }));
  proc.on("close", (code) => resolve({ ok: code === 0, out: out.trim(), err: err.trim() }));
  if (input !== undefined) { proc.stdin.write(input); proc.stdin.end(); }
});

const readRef = () => {
  try { return JSON.parse(fs.readFileSync(REF_FILE, "utf8")); } catch { return null; }
};

async function pushNow() {
  let body;
  try {
    body = fs.readFileSync(DATA_FILE, "utf8");
  } catch {
    return { ok: false, why: "nothing to back up yet" };
  }

  // The gist API wants the file content as a JSON string, so hand it the
  // whole payload on stdin rather than fighting shell quoting.
  const ref = readRef();
  const payload = JSON.stringify({
    description: "KISR quiz leaderboard — automatic booth backup",
    files: { [FILENAME]: { content: body } },
  });

  if (ref && ref.id) {
    const res = await gh(["api", `gists/${ref.id}`, "-X", "PATCH", "--input", "-"], payload);
    if (res.ok) return { ok: true, id: ref.id, url: ref.url };
    // The gist was deleted out from under us: fall through and make a new one.
  }

  const created = await gh(
    ["api", "gists", "-X", "POST", "--input", "-"],
    JSON.stringify({ ...JSON.parse(payload), public: false })
  );
  if (!created.ok) return { ok: false, why: created.err || "gh call failed" };

  try {
    const gist = JSON.parse(created.out);
    fs.mkdirSync(path.dirname(REF_FILE), { recursive: true });
    fs.writeFileSync(REF_FILE, JSON.stringify({ id: gist.id, url: gist.html_url }, null, 2));
    return { ok: true, id: gist.id, url: gist.html_url, created: true };
  } catch {
    return { ok: false, why: "could not read the gist back" };
  }
}

// Scores arrive in bursts when a queue of visitors all finish together, so
// wait for the flurry to settle rather than pushing once per person.
let pending = null;
function schedule(onDone) {
  clearTimeout(pending);
  pending = setTimeout(() => {
    pushNow().then((r) => onDone && onDone(r));
  }, DEBOUNCE_MS);
}

// Pulls the last saved board back down. Used when the local file is gone —
// a fresh laptop, or a folder that got deleted between sessions.
async function restore() {
  const ref = readRef();
  if (!ref || !ref.id) return { ok: false, why: "no backup on record" };
  const res = await gh(["api", `gists/${ref.id}`, "--jq", `.files["${FILENAME}"].content`]);
  if (!res.ok || !res.out) return { ok: false, why: res.err || "backup was empty" };
  try {
    JSON.parse(res.out); // refuse to write anything that is not valid data
    fs.mkdirSync(path.dirname(DATA_FILE), { recursive: true });
    fs.writeFileSync(DATA_FILE, res.out, "utf8");
    return { ok: true, url: ref.url };
  } catch {
    return { ok: false, why: "backup was not readable" };
  }
}

module.exports = { schedule, pushNow, restore, readRef };
