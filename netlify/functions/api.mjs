// ============================================================
//  The same API server.js exposes, backed by Netlify Blobs so the
//  deployed site keeps ONE shared leaderboard across every phone.
//  Without this, a static deploy silently gives each device its own
//  private board, which defeats the point of the QR code.
// ============================================================
import { getStore } from "@netlify/blobs";

const LEVELS = ["easy", "medium", "hard"];
const MAX_NAME_LEN = 24;
const KEY = "board";
// Kept apart from the board so clearing the scores never resets the look.
const LOOK_KEY = "look";

const cleanLevel = (v) => (LEVELS.includes(String(v)) ? String(v) : "easy");

// Names are claimed per level, so one visitor can play all three boards.
const key = (level, name) =>
  cleanLevel(level) + "|" + String(name).trim().toLowerCase().replace(/\s+/g, " ");

function cleanName(raw) {
  const name = String(raw ?? "").trim().replace(/\s+/g, " ");
  if (!name) return { error: "empty" };
  if (name.length > MAX_NAME_LEN) return { error: "too_long" };
  return { name };
}

// Highest score wins; a tie goes to whoever answered fastest.
const sortScores = (scores) =>
  scores.slice().sort((a, b) =>
    b.score - a.score ||
    (a.timeMs ?? Infinity) - (b.timeMs ?? Infinity) ||
    a.ts - b.ts);

const store = () => getStore({ name: "kisr-quiz", consistency: "strong" });

async function read() {
  const raw = await store().get(KEY, { type: "json" });
  return {
    reserved: raw?.reserved && typeof raw.reserved === "object" ? raw.reserved : {},
    scores: Array.isArray(raw?.scores) ? raw.scores : [],
  };
}

const write = (data) => store().setJSON(KEY, data);

const json = (body, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" },
  });

export default async function handler(request) {
  const url = new URL(request.url);
  const route = url.pathname.replace(/^.*\/api/, "");

  if (route === "/leaderboard" && request.method === "GET") {
    const data = await read();
    const level = cleanLevel(url.searchParams.get("level"));
    const ranked = sortScores(data.scores.filter((e) => e.level === level));
    // Visitors see a top ten; the admin needs the whole board to delete from.
    const limit = url.searchParams.get("all") === "1" ? ranked.length : 10;
    return json({ level, top: ranked.slice(0, limit), count: ranked.length, allCount: data.scores.length });
  }

  if (route === "/reserve" && request.method === "POST") {
    const body = await request.json().catch(() => ({}));
    const { name, error } = cleanName(body.name);
    if (error) return json({ ok: false, reason: error }, 400);

    const level = cleanLevel(body.level);
    const data = await read();
    if (key(level, name) in data.reserved) return json({ ok: false, reason: "taken" }, 409);

    data.reserved[key(level, name)] = Date.now();
    await write(data);
    return json({ ok: true, name });
  }

  if (route === "/score" && request.method === "POST") {
    const body = await request.json().catch(() => ({}));
    const { name, error } = cleanName(body.name);
    if (error) return json({ ok: false, reason: error }, 400);

    const level = cleanLevel(body.level);
    const data = await read();
    if (data.scores.some((e) => key(e.level, e.name) === key(level, name))) {
      return json({ ok: false, reason: "taken" }, 409);
    }

    const entry = {
      name,
      score: Number(body.score) || 0,
      outOf: Number(body.outOf) || 0,
      correct: Number(body.correct) || 0,
      total: Number(body.total) || 0,
      timeMs: Number(body.timeMs) || 0,
      level,
      ts: Date.now(),
    };
    data.reserved[key(level, name)] = entry.ts;
    data.scores.push(entry);
    await write(data);

    const ranked = sortScores(data.scores.filter((e) => e.level === level));
    return json({ ok: true, rank: ranked.findIndex((e) => e.ts === entry.ts) + 1, top: ranked.slice(0, 10) });
  }

  // The theme/font/background the admin picked, so every phone that scans
  // the QR shows the same thing without anyone touching the deploy.
  if (route === "/look" && request.method === "GET") {
    const look = await store().get(LOOK_KEY, { type: "json" });
    return json(look && typeof look.theme === "string" ? look : {});
  }

  if (route === "/look" && request.method === "POST") {
    const body = await request.json().catch(() => ({}));
    const look = {
      theme: String(body.theme || "kisr"),
      font: Number(body.font) || 0,
      bg: String(body.bg || "grid"),
    };
    await store().setJSON(LOOK_KEY, look);
    return json({ ok: true, look });
  }

  // Clearing one board must not touch the other two — each level has its
  // own giveaway, so easy can be wiped between sessions while hard stands.
  if (route === "/reset" && request.method === "POST") {
    const body = await request.json().catch(() => ({}));
    if (!body.level) {
      await write({ reserved: {}, scores: [] });
      return json({ ok: true, cleared: "all" });
    }
    const level = cleanLevel(body.level);
    const data = await read();
    data.scores = data.scores.filter((e) => e.level !== level);
    for (const k of Object.keys(data.reserved)) {
      if (k.startsWith(level + "|")) delete data.reserved[k];
    }
    await write(data);
    return json({ ok: true, cleared: level });
  }

  // Removing one person also frees their name, so a misspelled entry can be
  // deleted and the same visitor can play again.
  if (route === "/delete" && request.method === "POST") {
    const body = await request.json().catch(() => ({}));
    const level = cleanLevel(body.level);
    const slot = key(level, body.name || "");
    const data = await read();
    const before = data.scores.length;
    data.scores = data.scores.filter((e) => key(e.level, e.name) !== slot);
    delete data.reserved[slot];
    await write(data);
    return json({ ok: true, removed: before - data.scores.length });
  }

  if (route === "/export.csv" && request.method === "GET") {
    const { scores } = await read();
    const ranked = LEVELS.flatMap((lv) => sortScores(scores.filter((e) => e.level === lv)));
    const header = "level,rank,name,score,outOf,correct,questions,seconds,timestamp";
    const seen = {};
    const rows = ranked.map((e) =>
      [e.level, (seen[e.level] = (seen[e.level] || 0) + 1),
       `"${e.name.replace(/"/g, '""')}"`, e.score, e.outOf ?? "", e.correct, e.total,
       ((e.timeMs || 0) / 1000).toFixed(1),
       new Date(e.ts).toISOString()].join(","));
    return new Response("﻿" + [header, ...rows].join("\n"), {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": 'attachment; filename="kisr-quiz-scores.csv"',
      },
    });
  }

  return json({ ok: false, reason: "unknown_route" }, 404);
}

export const config = { path: "/api/*" };
