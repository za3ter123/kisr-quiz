# KISR Sustainability Quiz

A booth quiz game for the Kuwait Institute for Scientific Research summer program.
Visitors scan a QR code, play on their own phones, and compete on a shared leaderboard.

There are two games, and they are two separate pages:

- **لاعب واحد / Single player** (`solo.html`) — **Kahoot**: four coloured, shaped
  answers, one big question at a time, on the visitor's own phone.
- **فريقين / Two teams** (`versus.html`) — **سين جيم (Seen Jeem)**: a board of
  categories where tiles are worth different amounts, run by a host on the booth
  screen.

A scanned QR lands on **`index.html`**, which is neither game — it is a chooser with
one card per mode and nothing else, so a visitor standing at the booth decides in a
tap. Each card opens its own page, and each page loads only its own game.

No join codes. A visitor types a name and plays.

---

## Running the booth

Double-click **`start.bat`**. About ten seconds later the QR sign opens by itself,
already pointing at a public HTTPS address. Leave the window open — closing it
shuts the booth down.

Or by hand:

```bash
node booth.js       # server + public address + QR sign, all three
```

It prints the address it came up on:

```
Booth is live at https://something-random.trycloudflare.com
```

**Visitors do not need the venue WiFi.** The address is public, so phones can play
over their own mobile data. The laptop needs internet; the phones just need a signal.

The address is issued fresh each run and changes if the connection drops. That is
why the sign is meant to be shown on a screen rather than printed: it reloads itself
every twenty seconds, so a reconnect updates the QR under everyone's nose. If you do
print it, restart the booth as little as possible.

The laptop's own WiFi address still works as a fallback, and the server prints it:

```
On this laptop:  http://localhost:4173
On phones:       http://192.168.8.134:4173
```

To run WiFi-only with no public address, use `node server.js` and `node make-qr.js`
separately. Then everyone must be on the same WiFi, and if the venue isolates
clients from each other, run a phone hotspot and join the laptop to it.

---

## The QR code

`node make-qr.js` writes two files:

- **`qr.html`** — a printable A4 sign with the QR, the URL, and "scan to play" in both
  languages. Print it, or show it fullscreen on a screen at the booth.
- **`qr.svg`** — the bare QR, if you want to drop it into your own poster.

`booth.js` writes both every time it connects, so the sign always matches the address
currently in use. The QR encoder is built in (`qr.js`), so this works offline too — a
WiFi-only booth still gets a correct code.

To point the QR somewhere else instead:

```bash
node make-qr.js https://your-deployed-url.com
```

---

## Two teams

**`versus.html`** is a real سين جيم board — 6 categories × 6 tiles, worth
200/200/400/400/600/600 — meant for the booth screen with a host running it.

- Type a name for each team. Both teams hold the same **three** powers every match:
  الحفرة, جاوب جوابين, اتصال بصديق. There is no draft — picking three of five was a
  setup step strangers at a booth could not make meaningfully, and it left the host
  with one more thing to explain before a game could start.
- Each team then drafts 3 board categories in turn, alternating, six total —
  Arabic reading order puts the first category picked on the right.
- The host taps a tile to open it. **الحفرة** is offered before the question itself;
  the other two once it's on screen. The host reveals the answer, then awards the
  tile to either team or nobody — regardless of whose turn it was, since the other
  team can always steal.
- **الحفرة** — if the digging team answers right, they take the tile's points and the
  other team loses the same amount; wrong costs them nothing extra.
- **اتصال بصديق** swaps in a fresh 60-second clock. **جاوب جوابين** is a host-facing
  reminder with no scoring effect of its own.
- The clock belongs to the host, same *Pause*/*Reset* as before.
- **No leaderboard.** A two-team match posts nothing and is not ranked anywhere. The
  two teams are in the same room playing each other on one screen, so the result is
  settled the moment the board runs out — a ranking against strangers who played
  hours earlier says nothing about who won here, and the two names are a group's
  joke for one match rather than a person to put on a board. Team names are not
  reserved either; the only rule is that the two teams in *this* match can't share
  a name.

---

## Names and the leaderboard

Names are unique across every device. The server claims a name the moment someone
starts, so two visitors can't both sit on the board as "Ahmad" — the second is asked to
pick another name. Matching ignores case and extra spaces, so `ahmad`, `Ahmad` and
`  AHMAD  ` all count as the same person.

Names are claimed per mode, so the same person could hold one on each board — though in
practice only the single-player board records anything. To make a name unique across the
whole booth instead, drop the mode out of `key()` in `server.js`.

Scores live in `data/scores.json` next to the server. Delete that file to wipe the board.

**If the game is served as plain static files** (no `server.js`), it falls back to
storing scores in that one browser instead, and the home screen says so. Useful as a
single-laptop backup if the network fails at the venue.

---

## Admin

Visitors see no admin control at all. Three ways in, any of them:

- **type the admin address into the name box** instead of a name, then press Start.
  `za3taristhebest@gmail.com` by default — change `adminName` at the top of `app.js`.
  Works in either language. It never starts a round, never reaches the board, and
  never claims the name.
- **hold the logo for 2.5 seconds**, then enter the PIN
- press **Ctrl+Shift+A**, then enter the PIN — **1234**, change `adminPin` in `app.js`

Inside:

- **The single-player board** — the full thing, not the visitors' top ten, so you can
  reach anybody. There is no mode switch: two-team matches are not recorded, so this
  is the only board there is.
- **✕ next to a name** — removes that one person and frees their name, so they
  can play again.
- **Clear this board** — wipes the board you are looking at.
- **Clear all scores** — wipes everything. Run it after testing, before the booth opens.
- **Download CSV** — every score grouped by mode, each mode ranked from 1, with
  times. Opens correctly in Excel including Arabic names.

One caveat worth knowing: the name box is in public view, so anyone who watches
you type the address can get in the same way. The PIN routes are quieter.

---

## Editing questions

Everything lives in `questions.js`. Two formats:

```js
// multiple choice
{
  type: "mcq",
  ar: { q: "السؤال", choices: ["أ","ب","ج","د"] },
  en: { q: "Question", choices: ["a","b","c","d"] },
  answer: 0                                 // index of the correct choice
}

// true / false
{
  type: "tf",
  ar: { q: "العبارة" },
  en: { q: "Statement" },
  answer: true
}
```

You can leave out `ar` or `en` — the game falls back to whichever one exists.

Twenty-four seed questions are in there, all multiple-choice: twelve general knowledge
and twelve on sustainable building. Replace them with yours.

Before they go live, run **`node audit-questions.js`**. It measures how well someone
scores who never read a word at the booth — the original bank let a visitor reach 77%
by always picking the longest option. The writing rules are at the top of `questions.js`.

---

## Settings

Top of `app.js`:

| Setting | Default | What it does |
|---|---|---|
| `roundTotal` | `10` | Every round is built to be worth exactly this many points. |
| `points` | `mcq: 1, tf: 0.5` | What each question type is worth. |
| `timeLimitSec` | `20` | Seconds per question. |
| `feedbackMs` | `1800` | How long the correct/wrong screen stays up. |
| `adminPin` | `"1234"` | PIN for the admin panel. |
| `adminName` | the admin email | Type this into the name box to open the admin panel. |
| `maxNameLen` | `24` | Longest player name. Must match `MAX_NAME_LEN` in `server.js`. |
| `boardCategoriesPerTeam` | `3` | Categories each team drafts for the two-team board. |
| `boardTileValues` | `[200,200,400,400,600,600]` | Points per tile, per category, on the board. |
| `boardTimeLimitSec` | `30` | Seconds per tile on the two-team board. |
| `friendCallSec` | `60` | Clock length "اتصال بصديق" swaps in. |

**Scoring: every round is out of 10.** A multiple-choice question is worth 1 point, a
true/false is worth 0.5 — a true/false guess is already a coin flip, so it earns less.
A wrong answer or a timeout scores zero.

The game draws questions until the round is worth exactly 10, so the number of questions
varies with the mix it happens to pull. The current bank is all multiple-choice, so a
round is exactly 10 questions; add true/false and it stretches toward 14.

**Ties break on total time — fastest wins.** Out of 10 in half-point steps there are only
21 possible scores, so at a busy booth a lot of people will finish on 10. The leaderboard
shows each player's time next to their score, and the CSV has it to a tenth of a second,
so there is always exactly one winner for the giveaway.

### One board

There is **one leaderboard**, for the single-player round. The two-team board keeps no
scores at all — a match is played and settled in the room.

The bank needs at least 10 points of questions or a round cannot reach 10: ten
multiple-choice, or eight multiple-choice plus four true/false. If it ever falls short
the game still runs and scores you out of what the bank holds — the result screen would
read `8 / 8.5` instead of `/ 10`.

---

## Randomization

Per player, every round:

- question order is shuffled
- multiple-choice options are shuffled (the correct answer moves with them)
- true/false gets its two buttons swapped at random

Same question bank for everyone, different order every time.

---

## Changing the look

Open **`/index.html?studio=1`**. Three choices, nothing else:

- **Theme** — 31 palettes. Every one is generated from a base hue and checked for
  contrast before it ships: body text 7:1 against the page, accents 3:1 against a
  surface. `kisr` is the institute's own colours and the default.
- **Font** — four pairings, each with a Latin and an Arabic face that suit each other.
- **Background** — grid, glow, dots, lines, rings or plain.

The chooser has no screens of its own, so that address hands you straight to
`/solo.html?studio=1`, which carries every screen the picker paints.

The **Screen** row paints home, question, correct, wrong, result and leaderboard so you
can judge a look across the whole app without playing a round. It only paints — it never
submits a score. On `/versus.html?studio=1` the row is shorter, offering only the screens
that page actually has — home alone, since the two-team page has no leaderboard.

A saved look applies to all three pages: each one reads it on load, and the server
serves whatever was saved last.

**Use this look** saves it on that device, and visitors then see it without the picker.
The picker is unreachable without `?studio=1` — no panel, nothing in the DOM.

Themes are regenerated by `scratchpad/gen_themes.js`, which writes both `themes.css`
and the `themes.json` the picker reads, so swatches can never drift from the CSS.

---

## Brand

The palette is sampled from the KISR logo, which runs a gradient from deep blue
(#0058a0) to cyan (#20a8d0). Gold appears only on first place, where it is a
universal signal rather than a brand colour.

Type is **Poppins** for Latin and **Cairo** for Arabic — the two families KISR
uses on their own site. Both are SIL Open Font Licensed and are self-hosted in
`fonts/` (220 KB), so the booth needs no internet for them.

All colours are CSS variables at the top of `styles.css`. Retuning to a new logo
means editing that block, not the stylesheet.

---

## Language

Arabic by default, with a labelled عربي / English switch in the corner. The whole
layout flips between RTL and LTR. The choice is remembered on that device, and can
only be changed from the home screen so nobody flips it mid-question.

---

## Files

```
index.html      the chooser a scanned QR lands on — two cards, no game
chooser.css/js  its styling and its share of the look + language, standalone
solo.html       single player: home, question, feedback, result, leaderboard, admin
versus.html     two teams: home, categories, board, board-question, result, admin
                (no leaderboard — a match is not recorded)
page-source.html   both games in one document — the source the two pages are cut
                from. Edit this, then `node build-pages.mjs` to rewrite both.
build-pages.mjs carves page-source.html into solo.html + versus.html
themes.css      31 generated palettes
themes.json     swatch data for the picker
studio.css/js   the look picker (?studio=1)
styles.css      all styling — booth-sized touch targets
app.js          game logic, scoring, language, admin gate
questions.js    the solo question bank  ← the only file you need to edit for solo
packs.js        the two-team board's categories and open-answer questions
audit-questions.js  scores the solo bank for how guessable it is without reading
audit-packs.js  scores the board: tier balance, giveaways, un-markable answers
server.js       serves the game, holds the shared leaderboard (no dependencies)
fonts/          Poppins + Cairo, self-hosted (OFL)
fonts.css       @font-face declarations
qr.js           QR encoder, so the sign can be rebuilt offline
make-qr.js      builds qr.html + qr.svg
start.bat       one-click launcher
```
