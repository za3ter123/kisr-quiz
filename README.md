# KISR Sustainability Quiz

A booth quiz game for the Kuwait Institute for Scientific Research summer program.
Visitors scan a QR code, play on their own phones, and compete on a shared leaderboard
per difficulty level.

Design borrows from two places:

- **Kahoot** — four coloured/shaped answers, one big question at a time.
- **سين جيم (Seen Jeem)** — questions are worth different amounts.

No lifelines, no join codes. A visitor types a name, answers questions, sees a score —
or two teams share one screen and take turns, which is the mode below.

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

The home screen has two modes. **لاعب واحد / Single player** is the round above.
**فريقين / Two teams** is one screen, two teams, alternating turns — closer to سين جيم
than to a phone quiz, and meant for the booth screen with a host running it.

- Type a name for each team, or leave them blank and they play as
  *الفريق الأول* and *الفريق الثاني*.
- Questions come in matched pairs, one of each pair per team, so both sides play for
  exactly the same number of points. Six questions each by default (`versusPerTeam`).
- The scoreboard sits either side of the clock and the live team's card lights up.
- **The clock belongs to the host.** *Pause* stops it — the answers grey out with it,
  so nobody can bank a point while it is stopped — and *Reset* puts it back to the full
  20 seconds, running or paused, whichever it was.
- The winner is whoever has more points; equal points reads as a tie.

Nothing here touches the leaderboard: team names are labels on a scoreboard, so no name
is claimed and no score is saved. Rounds are local to the screen they are played on.

---

## Names and the leaderboard

Names are unique **per level**, across every device. The server claims a name the moment
someone starts, so two visitors can't both sit on the easy board as "Ahmad" — the second
is asked to pick another name. Matching ignores case and extra spaces, so `ahmad`,
`Ahmad` and `  AHMAD  ` all count as the same person.

The same person *can* play all three levels, appearing once on each board. To make a name
unique across the whole booth instead, drop the level out of `key()` in `server.js`.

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

- **The board for each level**, switched with the tabs. This is the full board,
  not the visitors' top ten, so you can reach anybody.
- **✕ next to a name** — removes that one person and frees their name, so they
  can play that level again. The other two levels are untouched.
- **Clear this level** — wipes only the board you are looking at. Easy can be
  cleared between sessions while hard keeps standing.
- **Clear all scores** — wipes all three at once. Run it after testing, before
  the booth opens.
- **Download CSV** — every score grouped by level, each level ranked from 1, with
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
  difficulty: "easy",                       // easy | medium | hard
  ar: { q: "السؤال", choices: ["أ","ب","ج","د"] },
  en: { q: "Question", choices: ["a","b","c","d"] },
  answer: 0                                 // index of the correct choice
}

// true / false
{
  type: "tf",
  difficulty: "medium",
  ar: { q: "العبارة" },
  en: { q: "Statement" },
  answer: true
}
```

You can leave out `ar` or `en` — the game falls back to whichever one exists.
Forty-seven seed questions on sustainable building are already in there — 13 multiple-choice
and 8 true/false, worth 13 points in each of the three levels. Replace them with yours.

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
| `versusPerTeam` | `6` | Questions each team answers in a two-team match. |

**Scoring: every round is out of 10.** A multiple-choice question is worth 1 point, a
true/false is worth 0.5 — a true/false guess is already a coin flip, so it earns less.
A wrong answer or a timeout scores zero.

The game draws questions until the round is worth exactly 10, so the number of questions
varies with the mix it happens to pull. With the current bank that lands between 10 and
14 questions: 10 multiple-choice, or 8 multiple-choice plus 4 true/false, and so on.

**Ties break on total time — fastest wins.** Out of 10 in half-point steps there are only
21 possible scores, so at a busy booth a lot of people will finish on 10. The leaderboard
shows each player's time next to their score, and the CSV has it to a tenth of a second,
so there is always exactly one winner for the giveaway.

### Levels

Three levels — easy, medium, hard — and **each keeps its own leaderboard**, so you can
hand out a giveaway per level. The result screen opens straight onto the board for
the level just played, and tabs switch between the three.

**Each level needs at least 10 points of its own questions**, or a round on that level
cannot reach 10. That means 10 multiple-choice, or 8 multiple-choice plus 4 true/false,
per level. The seed bank carries 13 points in each.

If a level ever falls short, the game still runs and scores you out of what that level
holds — the result screen would read `8 / 8.5` instead of `/ 10`.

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

The **Screen** row paints home, question, correct, wrong, result and leaderboard so you
can judge a look across the whole app without playing a round. It only paints — it never
submits a score.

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
index.html      screens: home, question, feedback, result, leaderboard, admin
themes.css      31 generated palettes
themes.json     swatch data for the picker
studio.css/js   the look picker (?studio=1)
styles.css      all styling — booth-sized touch targets
app.js          game logic, scoring, language, admin gate
questions.js    the question bank  ← the only file you need to edit
server.js       serves the game, holds the shared leaderboard (no dependencies)
fonts/          Poppins + Cairo, self-hosted (OFL)
fonts.css       @font-face declarations
qr.js           QR encoder, so the sign can be rebuilt offline
make-qr.js      builds qr.html + qr.svg
start.bat       one-click launcher
```
