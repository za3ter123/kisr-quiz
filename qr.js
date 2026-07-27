// ============================================================
//  Minimal QR encoder — byte mode, error correction level M,
//  versions 1 to 10 (up to 213 characters). No dependencies, so
//  the booth laptop can regenerate its QR with no internet.
//
//    const { encodeQR } = require("./qr.js");
//    const { size, modules } = encodeQR("http://192.168.1.5:4173");
// ============================================================

// --- per-version spec: [totalCodewords, ecPerBlock, [ [blocks, dataCodewords], ... ] ]
const VERSIONS = {
  1:  [26,  10, [[1, 16]]],
  2:  [44,  16, [[1, 28]]],
  3:  [70,  26, [[1, 44]]],
  4:  [100, 18, [[2, 32]]],
  5:  [134, 24, [[2, 43]]],
  6:  [172, 16, [[4, 27]]],
  7:  [196, 18, [[4, 31]]],
  8:  [242, 22, [[2, 38], [2, 39]]],
  9:  [292, 22, [[3, 36], [2, 37]]],
  10: [346, 26, [[4, 43], [1, 44]]],
};

const ALIGN_CENTERS = {
  1: [], 2: [6, 18], 3: [6, 22], 4: [6, 26], 5: [6, 30],
  6: [6, 34], 7: [6, 22, 38], 8: [6, 24, 42], 9: [6, 26, 46], 10: [6, 28, 50],
};

// --- GF(256) tables, primitive polynomial 0x11d
const EXP = new Uint8Array(512);
const LOG = new Uint8Array(256);
(() => {
  let x = 1;
  for (let i = 0; i < 255; i++) {
    EXP[i] = x;
    LOG[x] = i;
    x <<= 1;
    if (x & 0x100) x ^= 0x11d;
  }
  for (let i = 255; i < 512; i++) EXP[i] = EXP[i - 255];
})();

const gfMul = (a, b) => (a === 0 || b === 0 ? 0 : EXP[LOG[a] + LOG[b]]);

function rsGenerator(degree) {
  let poly = [1];
  for (let i = 0; i < degree; i++) {
    const next = new Array(poly.length + 1).fill(0);
    // poly is highest-degree-first, so multiplying by (x + a^i) shifts one
    // term up and scales the other.
    for (let j = 0; j < poly.length; j++) {
      next[j] ^= poly[j];
      next[j + 1] ^= gfMul(poly[j], EXP[i]);
    }
    poly = next;
  }
  return poly;
}

function rsEncode(data, ecLength) {
  const gen = rsGenerator(ecLength);
  const remainder = new Array(ecLength).fill(0);
  for (const byte of data) {
    const factor = byte ^ remainder[0];
    remainder.shift();
    remainder.push(0);
    for (let i = 0; i < ecLength; i++) remainder[i] ^= gfMul(gen[i + 1], factor);
  }
  return remainder;
}

// --- bit stream -> interleaved codewords
function buildCodewords(bytes, version) {
  const [, ecPerBlock, groups] = VERSIONS[version];
  const countBits = version < 10 ? 8 : 16;

  const bits = [];
  const push = (value, length) => {
    for (let i = length - 1; i >= 0; i--) bits.push((value >> i) & 1);
  };

  push(0b0100, 4);            // byte mode
  push(bytes.length, countBits);
  for (const b of bytes) push(b, 8);

  const dataCodewords = groups.reduce((sum, [n, size]) => sum + n * size, 0);
  const capacityBits = dataCodewords * 8;
  push(0, Math.min(4, capacityBits - bits.length)); // terminator
  while (bits.length % 8) bits.push(0);

  const data = [];
  for (let i = 0; i < bits.length; i += 8) {
    data.push(bits.slice(i, i + 8).reduce((acc, bit) => (acc << 1) | bit, 0));
  }
  const PADDING = [0xec, 0x11]; // pad bytes alternate, starting with 0xEC
  for (let i = 0; data.length < dataCodewords; i++) data.push(PADDING[i % 2]);

  // split into blocks, then interleave
  const dataBlocks = [];
  const ecBlocks = [];
  let offset = 0;
  for (const [blockCount, blockSize] of groups) {
    for (let i = 0; i < blockCount; i++) {
      const block = data.slice(offset, offset + blockSize);
      offset += blockSize;
      dataBlocks.push(block);
      ecBlocks.push(rsEncode(block, ecPerBlock));
    }
  }

  const result = [];
  const maxData = Math.max(...dataBlocks.map((b) => b.length));
  for (let i = 0; i < maxData; i++) {
    for (const block of dataBlocks) if (i < block.length) result.push(block[i]);
  }
  for (let i = 0; i < ecPerBlock; i++) {
    for (const block of ecBlocks) result.push(block[i]);
  }
  return result;
}

// --- matrix construction
function blankMatrix(size) {
  return {
    modules: Array.from({ length: size }, () => new Array(size).fill(false)),
    reserved: Array.from({ length: size }, () => new Array(size).fill(false)),
  };
}

function placeFixedPatterns(m, size, version) {
  const set = (r, c, on) => {
    m.modules[r][c] = on;
    m.reserved[r][c] = true;
  };

  const finder = (row, col) => {
    for (let r = -1; r <= 7; r++) {
      for (let c = -1; c <= 7; c++) {
        const rr = row + r;
        const cc = col + c;
        if (rr < 0 || rr >= size || cc < 0 || cc >= size) continue;
        const inRing = (r >= 0 && r <= 6 && (c === 0 || c === 6)) || (c >= 0 && c <= 6 && (r === 0 || r === 6));
        const inCore = r >= 2 && r <= 4 && c >= 2 && c <= 4;
        set(rr, cc, inRing || inCore);
      }
    }
  };
  finder(0, 0);
  finder(0, size - 7);
  finder(size - 7, 0);

  for (let i = 8; i < size - 8; i++) {
    set(6, i, i % 2 === 0);
    set(i, 6, i % 2 === 0);
  }

  const centers = ALIGN_CENTERS[version];
  for (const r of centers) {
    for (const c of centers) {
      const nearFinder =
        (r === 6 && c === 6) || (r === 6 && c === size - 7) || (r === size - 7 && c === 6);
      if (nearFinder) continue;
      for (let dr = -2; dr <= 2; dr++) {
        for (let dc = -2; dc <= 2; dc++) {
          set(r + dr, c + dc, Math.max(Math.abs(dr), Math.abs(dc)) !== 1);
        }
      }
    }
  }

  set(size - 8, 8, true); // the always-dark module

  // reserve format areas
  for (let i = 0; i < 9; i++) {
    if (!m.reserved[8][i]) m.reserved[8][i] = true;
    if (!m.reserved[i][8]) m.reserved[i][8] = true;
  }
  for (let i = 0; i < 8; i++) {
    m.reserved[8][size - 1 - i] = true;
    m.reserved[size - 1 - i][8] = true;
  }

  if (version >= 7) {
    for (let i = 0; i < 6; i++) {
      for (let j = 0; j < 3; j++) {
        m.reserved[size - 11 + j][i] = true;
        m.reserved[i][size - 11 + j] = true;
      }
    }
  }
}

function placeData(m, size, codewords) {
  const bits = [];
  for (const byte of codewords) {
    for (let i = 7; i >= 0; i--) bits.push((byte >> i) & 1);
  }

  let bitIndex = 0;
  let upward = true;
  for (let right = size - 1; right > 0; right -= 2) {
    if (right === 6) right = 5; // skip the vertical timing column
    for (let step = 0; step < size; step++) {
      const row = upward ? size - 1 - step : step;
      for (const col of [right, right - 1]) {
        if (m.reserved[row][col]) continue;
        m.modules[row][col] = bitIndex < bits.length ? bits[bitIndex] === 1 : false;
        bitIndex++;
      }
    }
    upward = !upward;
  }
}

const MASKS = [
  (r, c) => (r + c) % 2 === 0,
  (r) => r % 2 === 0,
  (r, c) => c % 3 === 0,
  (r, c) => (r + c) % 3 === 0,
  (r, c) => (Math.floor(r / 2) + Math.floor(c / 3)) % 2 === 0,
  (r, c) => ((r * c) % 2) + ((r * c) % 3) === 0,
  (r, c) => (((r * c) % 2) + ((r * c) % 3)) % 2 === 0,
  (r, c) => (((r + c) % 2) + ((r * c) % 3)) % 2 === 0,
];

function penalty(modules, size) {
  let score = 0;

  // rule 1: runs of 5 or more
  const scanLine = (get) => {
    let run = 1;
    for (let i = 1; i < size; i++) {
      if (get(i) === get(i - 1)) {
        run++;
      } else {
        if (run >= 5) score += 3 + (run - 5);
        run = 1;
      }
    }
    if (run >= 5) score += 3 + (run - 5);
  };
  for (let i = 0; i < size; i++) {
    scanLine((j) => modules[i][j]);
    scanLine((j) => modules[j][i]);
  }

  // rule 2: 2x2 blocks of one colour
  for (let r = 0; r < size - 1; r++) {
    for (let c = 0; c < size - 1; c++) {
      const v = modules[r][c];
      if (v === modules[r][c + 1] && v === modules[r + 1][c] && v === modules[r + 1][c + 1]) score += 3;
    }
  }

  // rule 3: finder-like patterns
  const A = [true, false, true, true, true, false, true, false, false, false, false];
  const B = [false, false, false, false, true, false, true, true, true, false, true];
  const matches = (get, start) =>
    A.every((v, k) => get(start + k) === v) || B.every((v, k) => get(start + k) === v);
  for (let i = 0; i < size; i++) {
    for (let j = 0; j <= size - 11; j++) {
      if (matches((k) => modules[i][k], j)) score += 40;
      if (matches((k) => modules[k][i], j)) score += 40;
    }
  }

  // rule 4: balance of dark and light
  let dark = 0;
  for (let r = 0; r < size; r++) for (let c = 0; c < size; c++) if (modules[r][c]) dark++;
  const percent = (dark * 100) / (size * size);
  score += Math.floor(Math.abs(percent - 50) / 5) * 10;

  return score;
}

function formatBits(maskIndex) {
  const EC_M = 0b00;
  const data = (EC_M << 3) | maskIndex;
  let rem = data << 10;
  for (let i = 14; i >= 10; i--) {
    if ((rem >> i) & 1) rem ^= 0x537 << (i - 10);
  }
  return ((data << 10) | rem) ^ 0x5412;
}

function versionBits(version) {
  let rem = version << 12;
  for (let i = 17; i >= 12; i--) {
    if ((rem >> i) & 1) rem ^= 0x1f25 << (i - 12);
  }
  return (version << 12) | rem;
}

function applyFormat(modules, size, maskIndex) {
  const bits = formatBits(maskIndex);
  // The most significant bit goes first, at (8,0) and at (size-1,8).
  const bit = (i) => ((bits >> (14 - i)) & 1) === 1;

  for (let i = 0; i <= 5; i++) modules[8][i] = bit(i);
  modules[8][7] = bit(6);
  modules[8][8] = bit(7);
  modules[7][8] = bit(8);
  for (let i = 9; i <= 14; i++) modules[14 - i][8] = bit(i);

  for (let i = 0; i <= 6; i++) modules[size - 1 - i][8] = bit(i);
  for (let i = 7; i <= 14; i++) modules[8][size - 15 + i] = bit(i);

  modules[size - 8][8] = true;
}

function applyVersionInfo(modules, size, version) {
  if (version < 7) return;
  const bits = versionBits(version);
  for (let i = 0; i < 18; i++) {
    const on = ((bits >> i) & 1) === 1;
    const row = Math.floor(i / 3);
    const col = i % 3;
    modules[size - 11 + col][row] = on;
    modules[row][size - 11 + col] = on;
  }
}

function pickVersion(byteLength) {
  for (let v = 1; v <= 10; v++) {
    const [, ecPerBlock, groups] = VERSIONS[v];
    const dataCodewords = groups.reduce((sum, [n, size]) => sum + n * size, 0);
    const countBits = v < 10 ? 8 : 16;
    if (dataCodewords * 8 - 4 - countBits >= byteLength * 8) return v;
  }
  throw new Error(`Text is too long for this encoder (${byteLength} bytes, max 213)`);
}

function encodeQR(text) {
  const bytes = Array.from(Buffer.from(String(text), "utf8"));
  const version = pickVersion(bytes.length);
  const size = 17 + version * 4;
  const codewords = buildCodewords(bytes, version);

  const base = blankMatrix(size);
  placeFixedPatterns(base, size, version);
  placeData(base, size, codewords);

  let best = null;
  for (let maskIndex = 0; maskIndex < 8; maskIndex++) {
    const modules = base.modules.map((row) => row.slice());
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        if (!base.reserved[r][c] && MASKS[maskIndex](r, c)) modules[r][c] = !modules[r][c];
      }
    }
    applyFormat(modules, size, maskIndex);
    applyVersionInfo(modules, size, version);

    const score = penalty(modules, size);
    if (!best || score < best.score) best = { score, modules, maskIndex };
  }

  return { size, version, mask: best.maskIndex, modules: best.modules };
}

// Renders the matrix as an SVG string, with the 4-module quiet zone the spec requires.
function toSvg(text, { quietZone = 4 } = {}) {
  const { size, modules } = encodeQR(text);
  const total = size + quietZone * 2;
  let path = "";
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (modules[r][c]) path += `M${c + quietZone} ${r + quietZone}h1v1h-1z`;
    }
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${total} ${total}" shape-rendering="crispEdges">` +
    `<rect width="${total}" height="${total}" fill="#fff"/>` +
    `<path d="${path}" fill="#000"/></svg>`;
}

// Renders the matrix as a PNG. An SVG is right for printing, but a phone
// cannot preview one and WhatsApp will not send it — so the shareable copy
// has to be a PNG. Written by hand rather than pulling in a library: the
// booth has to be able to regenerate this at the venue with no internet.
function toPng(text, { quietZone = 4, target = 1000 } = {}) {
  const zlib = require("node:zlib");
  const { size, modules } = encodeQR(text);
  const span = size + quietZone * 2;
  const scale = Math.max(1, Math.round(target / span));
  const px = span * scale;

  // 8-bit greyscale, one filter byte per row, 0 = no filtering.
  const raw = Buffer.alloc((px + 1) * px, 0xff);
  for (let y = 0; y < px; y++) {
    raw[y * (px + 1)] = 0;
    const row = Math.floor(y / scale) - quietZone;
    if (row < 0 || row >= size) continue;
    for (let x = 0; x < px; x++) {
      const col = Math.floor(x / scale) - quietZone;
      if (col >= 0 && col < size && modules[row][col]) raw[y * (px + 1) + 1 + x] = 0x00;
    }
  }

  const table = [];
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    table[n] = c >>> 0;
  }
  const crc = (buf) => {
    let c = 0xffffffff;
    for (const b of buf) c = table[(c ^ b) & 0xff] ^ (c >>> 8);
    return (c ^ 0xffffffff) >>> 0;
  };
  const chunk = (type, data) => {
    const len = Buffer.alloc(4);
    len.writeUInt32BE(data.length);
    const body = Buffer.concat([Buffer.from(type, "ascii"), data]);
    const tail = Buffer.alloc(4);
    tail.writeUInt32BE(crc(body));
    return Buffer.concat([len, body, tail]);
  };

  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(px, 0);
  ihdr.writeUInt32BE(px, 4);
  ihdr[8] = 8;   // bit depth
  ihdr[9] = 0;   // colour type: greyscale
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk("IHDR", ihdr),
    chunk("IDAT", zlib.deflateSync(raw, { level: 9 })),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}

module.exports = { encodeQR, toSvg, toPng };
