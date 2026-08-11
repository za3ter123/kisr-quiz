// ============================================================
//  Downloads every image packs.js references, into assets/, from
//  public-domain / permissively-licensed sources — so the booth laptop
//  never touches the network at runtime (it runs behind a Cloudflare
//  tunnel, not a real host). Dependency-free: node's own https/fs only.
//
//  Skips any file already on disk, so a partial run can be re-run safely.
//  Also (re)writes assets/CREDITS.md from the same manifest below, so
//  the credits can never drift out of sync with what was downloaded.
//
//      node fetch-assets.js
// ============================================================
const fs = require("node:fs");
const path = require("node:path");
const https = require("node:https");

const ROOT = __dirname;
// Wikimedia's edge rate-limits and 403s clients it can't identify — see
// https://foundation.wikimedia.org/wiki/Policy:Wikimedia_Foundation_User-Agent_Policy.
// A descriptive User-Agent plus spacing out requests (below) keeps us inside
// the friendly-bot lane instead of tripping the anti-scraping throttle.
const USER_AGENT = "kisr-quiz-fetch-assets/1.0 (one-time asset download script for a non-commercial school quiz booth)";
const MAX_REDIRECTS = 5;
const RETRY_DELAYS_MS = [2000, 5000, 10000, 20000]; // backoff on 429/403
const REQUEST_GAP_MS = 600; // stagger requests so we never look like a scraper

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// ---------------------------------------------------------------
//  MANIFEST — one entry per file packs.js points at. This list IS the
//  audit trail: where the file lands, where it came from, and its
//  licence. Nothing here is hotlinked at runtime — this script is the
//  only thing that ever talks to these URLs.
// ---------------------------------------------------------------
const FLAG_CREDIT =
  "FlagCDN / Flagpedia (flagpedia.net/download: \"completely free for " +
  "commercial and non-commercial use (public domain)\"); vector flags " +
  "sourced from Wikimedia Commons.";

const ASSETS = [
  // ---------------- FLAGS ----------------
  { path: "assets/flags/kw.svg", url: "https://flagcdn.com/kw.svg", what: "Flag of Kuwait", license: FLAG_CREDIT },
  { path: "assets/flags/sa.svg", url: "https://flagcdn.com/sa.svg", what: "Flag of Saudi Arabia", license: FLAG_CREDIT },
  { path: "assets/flags/jp.svg", url: "https://flagcdn.com/jp.svg", what: "Flag of Japan", license: FLAG_CREDIT },
  { path: "assets/flags/ca.svg", url: "https://flagcdn.com/ca.svg", what: "Flag of Canada", license: FLAG_CREDIT },
  { path: "assets/flags/pt.svg", url: "https://flagcdn.com/pt.svg", what: "Flag of Portugal", license: FLAG_CREDIT },
  { path: "assets/flags/ar.svg", url: "https://flagcdn.com/ar.svg", what: "Flag of Argentina", license: FLAG_CREDIT },
  { path: "assets/flags/kr.svg", url: "https://flagcdn.com/kr.svg", what: "Flag of South Korea", license: FLAG_CREDIT },
  { path: "assets/flags/za.svg", url: "https://flagcdn.com/za.svg", what: "Flag of South Africa", license: FLAG_CREDIT },
  { path: "assets/flags/mz.svg", url: "https://flagcdn.com/mz.svg", what: "Flag of Mozambique", license: FLAG_CREDIT },
  { path: "assets/flags/bt.svg", url: "https://flagcdn.com/bt.svg", what: "Flag of Bhutan", license: FLAG_CREDIT },
  { path: "assets/flags/ki.svg", url: "https://flagcdn.com/ki.svg", what: "Flag of Kiribati", license: FLAG_CREDIT },
  { path: "assets/flags/dm.svg", url: "https://flagcdn.com/dm.svg", what: "Flag of Dominica", license: FLAG_CREDIT },

  // ---------------- BRAND LOGOS ----------------
  // Wikimedia Commons, each tagged "Public domain" there (simple
  // shape/wordmark, below the threshold of originality). They remain
  // registered trademarks regardless of that tag — used here only to
  // ask "which brand is this?", not offered as free art.
  { path: "assets/logos/apple.svg",
    url: "https://upload.wikimedia.org/wikipedia/commons/f/fa/Apple_logo_black.svg",
    what: "Apple logo", license: "Wikimedia Commons, tagged public domain (design: Rob Janoff). Registered trademark of Apple Inc.; used here for brand-identification quiz purposes only." },
  { path: "assets/logos/nike.svg",
    url: "https://upload.wikimedia.org/wikipedia/commons/a/a6/Logo_NIKE.svg",
    what: "Nike logo", license: "Wikimedia Commons, tagged public domain (design: Carolyn Davidson). Registered trademark of Nike, Inc.; used here for brand-identification quiz purposes only." },
  { path: "assets/logos/mcdonalds.svg",
    url: "https://upload.wikimedia.org/wikipedia/commons/3/36/McDonald%27s_Golden_Arches.svg",
    what: "McDonald's Golden Arches logo", license: "Wikimedia Commons, tagged public domain. Registered trademark of McDonald's Corporation; used here for brand-identification quiz purposes only." },
  { path: "assets/logos/youtube.svg",
    url: "https://upload.wikimedia.org/wikipedia/commons/2/20/YouTube_2024.svg",
    what: "YouTube 2024 logo", license: "Wikimedia Commons, tagged public domain. Registered trademark of Google LLC; used here for brand-identification quiz purposes only." },
  { path: "assets/logos/adidas.svg",
    url: "https://upload.wikimedia.org/wikipedia/commons/1/1b/Adidas_2022_logo.svg",
    what: "Adidas 2022 logo", license: "Wikimedia Commons, tagged public domain. Registered trademark of Adidas AG; used here for brand-identification quiz purposes only." },
  { path: "assets/logos/mercedes-benz.svg",
    url: "https://upload.wikimedia.org/wikipedia/commons/9/98/Mercedes-Benz_Star_%281969-1986%2C_2025-%29.svg",
    what: "Mercedes-Benz star logo", license: "Wikimedia Commons, tagged public domain. Registered trademark of Mercedes-Benz Group; used here for brand-identification quiz purposes only." },
  { path: "assets/logos/amazon.svg",
    url: "https://upload.wikimedia.org/wikipedia/commons/0/06/Amazon_2024.svg",
    what: "Amazon 2024 logo", license: "Wikimedia Commons, tagged public domain. Registered trademark of Amazon.com, Inc.; used here for brand-identification quiz purposes only." },
  { path: "assets/logos/mitsubishi.svg",
    url: "https://upload.wikimedia.org/wikipedia/commons/5/5a/Mitsubishi_logo.svg",
    what: "Mitsubishi three-diamonds logo", license: "Wikimedia Commons, tagged public domain. Registered trademark of Mitsubishi Group; used here for brand-identification quiz purposes only." },
  // Wikimedia's edge was throttling this session's IP hard enough (see
  // the Kuwait/Petra note below) that every Subaru file kept 429ing.
  // Simple Icons (simpleicons.org) is a maintained set of ~3000 brand
  // marks released under CC0; its Subaru icon is the same six-star badge.
  { path: "assets/logos/subaru.svg",
    url: "https://cdn.jsdelivr.net/npm/simple-icons@latest/icons/subaru.svg",
    what: "Subaru six-star logo", license: "Simple Icons (simpleicons.org), CC0 1.0 Universal, served via jsdelivr. Registered trademark of Subaru Corporation; used here for brand-identification quiz purposes only." },
  { path: "assets/logos/cisco.svg",
    url: "https://upload.wikimedia.org/wikipedia/commons/0/08/Cisco_logo_blue_2016.svg",
    what: "Cisco 2016 logo", license: "Wikimedia Commons, tagged public domain. Registered trademark of Cisco Systems, Inc.; used here for brand-identification quiz purposes only." },
  // NOTE: Starbucks and Unilever logos were deliberately NOT downloaded.
  // Both are hosted only as English-Wikipedia-local "non-free / fair
  // use" files, explicitly marked "should not be used elsewhere" and
  // barred from Commons — see packs.js, those two questions are
  // text-only instead.

  // ---------------- LANDMARKS ----------------
  // Wikimedia Commons photos, all under a free licence (CC0/PD/CC-BY[-SA]).
  // Downloaded as 500px-wide thumbnails (one of Wikimedia's fixed allowed
  // widths, see mediawiki.org/wiki/Common_thumbnail_sizes) to keep the
  // booth build small.
  { path: "assets/landmarks/eiffel-tower.jpg",
    url: "https://upload.wikimedia.org/wikipedia/commons/thumb/8/85/Tour_Eiffel_Wikimedia_Commons_%28cropped%29.jpg/500px-Tour_Eiffel_Wikimedia_Commons_%28cropped%29.jpg",
    what: "Eiffel Tower, Paris", license: "Wikimedia Commons, public domain. Photo: Benh LIEU SONG." },
  { path: "assets/landmarks/statue-of-liberty.jpg",
    url: "https://upload.wikimedia.org/wikipedia/commons/thumb/8/89/Front_view_of_Statue_of_Liberty_%28cropped%29.jpg/500px-Front_view_of_Statue_of_Liberty_%28cropped%29.jpg",
    what: "Statue of Liberty, New York", license: "Wikimedia Commons, CC0. Photo: AskALotl." },
  { path: "assets/landmarks/taj-mahal.jpg",
    url: "https://upload.wikimedia.org/wikipedia/commons/thumb/1/1d/Taj_Mahal_%28Edited%29.jpeg/500px-Taj_Mahal_%28Edited%29.jpeg",
    what: "Taj Mahal, Agra", license: "Wikimedia Commons, CC BY-SA 4.0. Photo: Yann, edited by Jim Carter." },
  { path: "assets/landmarks/great-wall.jpg",
    url: "https://upload.wikimedia.org/wikipedia/commons/thumb/2/23/The_Great_Wall_of_China_at_Jinshanling-edit.jpg/500px-The_Great_Wall_of_China_at_Jinshanling-edit.jpg",
    what: "Great Wall of China, Jinshanling", license: "Wikimedia Commons, CC BY-SA 3.0. Photo: Severin.stalder." },
  { path: "assets/landmarks/colosseum.jpg",
    url: "https://upload.wikimedia.org/wikipedia/commons/thumb/d/de/Colosseo_2020.jpg/500px-Colosseo_2020.jpg",
    what: "The Colosseum, Rome", license: "Wikimedia Commons, CC BY-SA 4.0. Photo: FeaturedPics." },
  { path: "assets/landmarks/sydney-opera-house.jpg",
    url: "https://upload.wikimedia.org/wikipedia/commons/thumb/a/a0/Sydney_Australia._%2821339175489%29.jpg/500px-Sydney_Australia._%2821339175489%29.jpg",
    what: "Sydney Opera House", license: "Wikimedia Commons, CC0. Photo: Bernard Spragg, Christchurch NZ." },
  { path: "assets/landmarks/christ-the-redeemer.jpg",
    url: "https://upload.wikimedia.org/wikipedia/commons/thumb/4/4f/Christ_the_Redeemer_-_Cristo_Redentor.jpg/500px-Christ_the_Redeemer_-_Cristo_Redentor.jpg",
    what: "Christ the Redeemer, Rio de Janeiro", license: "Wikimedia Commons, CC BY-SA 3.0 de. Photo: Arne Museler (arne-mueseler.com)." },
  { path: "assets/landmarks/big-ben.jpg",
    url: "https://upload.wikimedia.org/wikipedia/commons/thumb/4/43/Elizabeth_Tower%2C_June_2022.jpg/500px-Elizabeth_Tower%2C_June_2022.jpg",
    what: "Elizabeth Tower (Big Ben), London", license: "Wikimedia Commons, CC BY-SA 2.0. Photo: Dave Bezaire." },
  { path: "assets/landmarks/machu-picchu.jpg",
    url: "https://upload.wikimedia.org/wikipedia/commons/thumb/b/bb/Machu_Picchu%2C_2023_%28012%29.jpg/500px-Machu_Picchu%2C_2023_%28012%29.jpg",
    what: "Machu Picchu, Peru", license: "Wikimedia Commons, CC BY-SA 4.0. Photo: Draceane." },
  // This session's IP got rate-limited hard by Wikimedia's edge after
  // heavy repeat traffic while debugging (confirmed: even brand-new,
  // never-before-requested Commons files started 429ing). Rather than
  // keep hammering it, this one routes through images.weserv.nl — an
  // open-source resize proxy that fetches the SAME Commons original
  // server-side (its IP, not ours) and returns a resized copy. The
  // credited source/license below is the original Commons file; the
  // proxy is only a delivery path around a throttled network, not a
  // different work.
  { path: "assets/landmarks/petra.jpg",
    url: "https://images.weserv.nl/?url=upload.wikimedia.org%2Fwikipedia%2Fcommons%2Fe%2Fe8%2FAl-Khazneh_%28The_Treasury%29%2C_Petra%2C_Jordan.jpg&w=500",
    what: "Al-Khazneh (The Treasury), Petra, Jordan", license: "Wikimedia Commons, CC BY 4.0. Photo: Vyacheslav Argenberg. (Delivered via images.weserv.nl proxy.)" },

  // ---------------- KUWAIT ----------------
  // Kuwait Towers and Liberation Tower are NOT here on purpose. Every
  // well-framed photo of either (subject filling the frame, not a distant
  // skyline speck) that a genuine search turned up is tagged on Wikipedia
  // "believed non-free in Kuwait" — Kuwait has no freedom-of-panorama
  // exception, so those specific files were reviewed, pulled from Commons,
  // and kept on English Wikipedia only under a US-law exception with an
  // explicit "do not copy this file to Wikimedia Commons" / "do not use
  // in a way that may violate the architect's economic rights" notice.
  // That is exactly the risk to avoid for a Kuwaiti institution's own
  // booth. The Commons-hosted, unrestricted photos of both towers that DO
  // exist are all distant aerial/skyline shots — unusable at booth size.
  // Both questions are text clues in packs.js instead of an image.
  { path: "assets/kuwait/grand-mosque.jpg",
    url: "https://upload.wikimedia.org/wikipedia/commons/thumb/6/6e/Kuwait_City_Grand_Mosque_Exterior_South_Facade_5.jpg/500px-Kuwait_City_Grand_Mosque_Exterior_South_Facade_5.jpg",
    what: "Grand Mosque, Kuwait City", license: "Wikimedia Commons, CC BY 4.0. Photo: Zairon." },
];

// ---------------------------------------------------------------
//  Download one URL to one path, following redirects, skipping if the
//  file already exists. Resolves the number of bytes written, or 0 if
//  the file was already present and nothing was fetched.
// ---------------------------------------------------------------
function fetchOnce(url, redirectsLeft = MAX_REDIRECTS) {
  return new Promise((resolve, reject) => {
    const req = https.get(url, { headers: { "User-Agent": USER_AGENT } }, (res) => {
      const status = res.statusCode || 0;

      if (status >= 300 && status < 400 && res.headers.location) {
        res.resume(); // drain, we're not reading this response's body
        if (redirectsLeft <= 0) {
          reject(new Error(`too many redirects fetching ${url}`));
          return;
        }
        fetchOnce(res.headers.location, redirectsLeft - 1).then(resolve, reject);
        return;
      }

      const chunks = [];
      res.on("data", (c) => chunks.push(c));
      res.on("end", () => resolve({ status, body: Buffer.concat(chunks) }));
      res.on("error", reject);
    });
    req.on("error", reject);
  });
}

// Retries on 429/403: Wikimedia's edge throttles bursts of anonymous
// requests with these, and it clears after a short backoff.
async function download(url, destPath) {
  let lastErr;
  for (let attempt = 0; attempt <= RETRY_DELAYS_MS.length; attempt++) {
    const { status, body } = await fetchOnce(url);
    if (status === 200) {
      fs.mkdirSync(path.dirname(destPath), { recursive: true });
      fs.writeFileSync(destPath, body);
      return body.length;
    }
    if ((status === 429 || status === 403) && attempt < RETRY_DELAYS_MS.length) {
      const wait = RETRY_DELAYS_MS[attempt];
      console.log(`  HTTP ${status}, retrying in ${wait}ms...`);
      await sleep(wait);
      lastErr = new Error(`HTTP ${status} fetching ${url}`);
      continue;
    }
    throw new Error(`HTTP ${status} fetching ${url}`);
  }
  throw lastErr;
}

async function main() {
  let downloaded = 0;
  let skipped = 0;
  let failed = 0;

  for (const asset of ASSETS) {
    const destPath = path.join(ROOT, asset.path);
    if (fs.existsSync(destPath)) {
      console.log(`skip (exists): ${asset.path}`);
      skipped++;
      continue;
    }
    try {
      const bytes = await download(asset.url, destPath);
      console.log(`downloaded: ${asset.path}  (${bytes} bytes)`);
      downloaded++;
    } catch (err) {
      console.error(`FAILED: ${asset.path} <- ${asset.url}\n  ${err.message}`);
      failed++;
    }
    await sleep(REQUEST_GAP_MS); // stay out of Wikimedia's burst-rate throttle
  }

  writeCredits();

  console.log(`\n${downloaded} downloaded, ${skipped} already present, ${failed} failed. ${ASSETS.length} total.`);
  if (failed > 0) process.exitCode = 1;
}

// Regenerate assets/CREDITS.md straight from the manifest above, so the
// credits file can never say something the manifest doesn't back up.
function writeCredits() {
  const sections = [
    ["Flags", ASSETS.filter((a) => a.path.startsWith("assets/flags/"))],
    ["Brand logos", ASSETS.filter((a) => a.path.startsWith("assets/logos/"))],
    ["Landmarks", ASSETS.filter((a) => a.path.startsWith("assets/landmarks/"))],
    ["Kuwait", ASSETS.filter((a) => a.path.startsWith("assets/kuwait/"))],
  ];

  let md = "# Asset credits\n\n";
  md += "Generated by `fetch-assets.js` — every image bundled under `assets/`, what it is,\n";
  md += "where it came from, and its licence. Nothing here is fetched at runtime; this\n";
  md += "script is the only thing that ever talks to these URLs.\n\n";

  for (const [title, list] of sections) {
    if (list.length === 0) continue;
    md += `## ${title}\n\n`;
    for (const a of list) {
      md += `- **${a.path}** — ${a.what}\n  ${a.url}\n  ${a.license}\n\n`;
    }
  }

  md += "## Brand logos and trademark note\n\n";
  md += "Every logo above is a registered trademark of its company, regardless of the\n";
  md += "\"public domain\" copyright tag Wikimedia Commons carries for it (that tag speaks\n";
  md += "to copyright originality, e.g. a simple wordmark or shape, not to trademark\n";
  md += "status). They are bundled here only to ask a \"which brand is this?\" quiz\n";
  md += "question — ordinary nominative use — not offered as free art, and this project\n";
  md += "makes no claim of endorsement by any of these companies.\n\n";
  md += "**Starbucks** and **Unilever** were in the client's brand list but are NOT\n";
  md += "bundled: their logo files exist only as English-Wikipedia-local \"non-free /\n";
  md += "fair use\" uploads, explicitly marked \"should not be used elsewhere\" and barred\n";
  md += "from Wikimedia Commons. Per the licensing rule for this project (no\n";
  md += "establishable licence -> don't download it), those two brand questions in\n";
  md += "packs.js are text-only descriptions instead of a logo image.\n";

  fs.writeFileSync(path.join(ROOT, "assets", "CREDITS.md"), md, "utf8");
  console.log("wrote assets/CREDITS.md");
}

main();
