/**
 * Build the two game pages from the combined one.
 *
 * The booth used to be a single page that switched between the single-player
 * round and the two-team board. They are now their own pages, reached from a
 * chooser at index.html, so each one carries only its own screens and a visitor
 * never loads the other game's markup.
 *
 * Generated rather than hand-maintained: the screens themselves are unchanged,
 * and a hand-split copy would drift from the original the first time anyone
 * edited a shared screen. Source of truth is `page-source.html`.
 *
 * Run: `node build-pages.mjs`
 */
import { readFileSync, writeFileSync } from 'node:fs';

const SOURCE = 'page-source.html';
const lines = readFileSync(SOURCE, 'utf8').split('\n');

/** Index of the line that opens the element with this id. */
function openIndex(id) {
  const i = lines.findIndex((l) => new RegExp(`^\\s*<(section|div) [^>]*id="${id}"`).test(l));
  if (i === -1) throw new Error(`no element with id="${id}"`);
  return i;
}

/**
 * The line range [start, end] of the element with this id, found by matching
 * indentation rather than by regex across the whole file — a non-greedy match
 * happily starts at some earlier comment and eats everything in between, which
 * is exactly how the first version of this script deleted the page's heading.
 */
function range(id) {
  const start = openIndex(id);
  const tag = /<(section|div)/.exec(lines[start])[1];
  const indent = /^(\s*)/.exec(lines[start])[1];
  const closing = `${indent}</${tag}>`;
  for (let i = start + 1; i < lines.length; i += 1) {
    if (lines[i] === closing) return [start, i];
  }
  throw new Error(`element id="${id}" never closes at its own indentation`);
}

/** The comment block directly above `start`, if one abuts it. */
function commentAbove(start) {
  let i = start - 1;
  if (!/-->\s*$/.test(lines[i] ?? '')) return null;
  while (i >= 0 && !/^\s*<!--/.test(lines[i])) i -= 1;
  return i >= 0 ? i : null;
}

function block(id) {
  const [start, end] = range(id);
  return lines.slice(start, end + 1).join('\n');
}

const head = lines.slice(0, openIndex('screen-home')).join('\n')
  // The comment banner that introduced the home screen, and the body tag we
  // re-open ourselves with the page's mode on it.
  .replace(/<!-- -+ HOME -+ -->\n?/, '')
  .replace(/<body>\n?/, '');

const scriptsStart = lines.findIndex((l) => l.startsWith('<script src="questions.js'));
const scriptsEnd = lines.findIndex((l) => l.startsWith('</body>'));
const scripts = lines.slice(scriptsStart, scriptsEnd).join('\n');

/**
 * The home screen minus whatever belongs to the other game. The mode toggle
 * goes entirely — the page you are on *is* the mode now.
 */
function homeFor(mode) {
  const drop = ['mode-row', mode === 'solo' ? 'versus-fields' : 'solo-fields'];
  const [homeStart, homeEnd] = range('screen-home');
  const cut = new Set();
  for (const id of drop) {
    const [start, end] = range(id);
    const comment = commentAbove(start);
    for (let i = comment ?? start; i <= end; i += 1) cut.add(i);
  }
  const kept = [];
  for (let i = homeStart; i <= homeEnd; i += 1) if (!cut.has(i)) kept.push(lines[i]);
  return kept
    .join('\n')
    // The team fields used to start hidden and be revealed by the mode toggle.
    // On their own page they are the only fields there are.
    .replace(/(<div id="versus-fields" class="field-block") hidden>/, '$1>')
    // The page can no longer switch modes itself, so offer the way back.
    // Only the single-player page keeps a leaderboard, so on the two-team page
    // the way back takes the button's place rather than sitting under it.
    .replace(
      /\n(\s*)<button id="to-leaderboard"[^]*?<\/button>/,
      mode === 'solo'
        ? `\n$1<button id="to-leaderboard" class="btn-ghost" type="button" data-i18n="leaderboard">لوحة المتصدرين</button>` +
          `\n$1<a class="btn-ghost home-switch" href="./" data-i18n="otherMode">الوضع الآخر</a>`
        : `\n$1<a class="btn-ghost home-switch" href="./" data-i18n="otherMode">الوضع الآخر</a>`,
    );
}

const PAGES = {
  'solo.html': {
    mode: 'solo',
    title: 'KISR Sustainability Quiz — Single player',
    screens: ['screen-quiz', 'screen-feedback', 'screen-result', 'screen-leaderboard', 'pin-panel', 'admin-panel'],
  },
  // No leaderboard here. Two teams play against each other in the room, on
  // one screen, and the result is settled the moment the board runs out —
  // there is nobody outside the match for a ranking to mean anything to.
  'versus.html': {
    mode: 'versus',
    title: 'KISR Sustainability Quiz — Two teams',
    screens: [
      'screen-categories',
      'screen-board',
      'screen-board-question',
      'screen-versus-result',
      'pin-panel',
      'admin-panel',
    ],
  },
};

for (const [file, page] of Object.entries(PAGES)) {
  const html = [
    head.replace(/<title>[^<]*<\/title>/, `<title>${page.title}</title>`).trimEnd(),
    `\n<body data-mode="${page.mode}">\n\n`,
    homeFor(page.mode),
    '\n\n',
    page.screens.map(block).join('\n\n'),
    '\n\n',
    scripts,
    '\n</body>\n</html>\n',
  ].join('');
  writeFileSync(file, html);
  console.log(`wrote ${file} — home + ${page.screens.length} screens`);
}
