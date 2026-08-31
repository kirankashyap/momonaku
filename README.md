# momonaku — Tokyo Lines

> How much of Tokyo's train system do you actually remember?

A mobile-first browser game for people who have just come back from a Tokyo
trip. Ten questions, about sixty seconds, one shareable result.

Plain HTML, CSS and vanilla JavaScript. No framework, no build step, no
backend, no database, no accounts, no map APIs, no analytics, no audio files.

**Unofficial and fan-made.** Not affiliated with JR East, Tokyo Metro, Toei
Transportation, or any other railway operator.

---

## Run it

Open `index.html` in a browser, or serve the folder:

```sh
python3 -m http.server 8000    # then visit http://localhost:8000
```

## Deploy

Copy `index.html`, `style.css`, `game.js`, `questions.js` and `lines.js` to any
static host — GitHub Pages, Cloudflare Pages, Netlify, Vercel static. There is
nothing to build and nothing to configure. `tools/` is development-only.

---

## Files

| File | Contains |
|---|---|
| `index.html` | Markup for the three screens: landing, game, result |
| `style.css` | Railway-wayfinding visual language, responsive down to 320px, background texture |
| `lines.js` | `LINES` — the canonical line-color registry. `STATIONS` — hand-validated station/line facts |
| `questions.js` | `QUESTIONS` — 129 questions, all referring to line IDs |
| `game.js` | State, question engine, `AudioManager`, result diagram, challenge links |
| `tools/validate.js` | Data integrity checks. No dependencies |

---

## The line-color rule

**Route colors are never invented, eyeballed, approximated, brightened,
darkened or replaced.** Every color in the game comes from the `LINES`
registry in `lines.js` and reaches the DOM unmodified.

UI states — hover, selected, correct, wrong, dimmed — are expressed with
opacity, outline, border, surrounding neutral background, scale and shadow
only. Nothing tints a route color, because the whole game rests on the player
recognising the real one.

Where text has to sit on top of a route color, `getReadableTextColor(hex)` in
`game.js` picks black or white for the **foreground**. It never touches the
route color underneath.

### Confidence metadata

Rail operators are inconsistent about publishing official sRGB/HEX values, so
every registry entry carries a `confidence` class:

| Class | Meaning | Count |
|---|---|---:|
| `high` | Strong published digital value, consistently documented | 13 |
| `medium` | Operator-defined line color, HEX from widely used digital references | 46 |
| `verify` | Check against current operator brand/route-map material before a commercial release | 18 |

JR East route maps are authoritative for *which color belongs to which line*,
but an official public HEX specification is not consistently exposed — most JR
values here are digital palette representations, not a claim of brand-spec
precision. The same applies to the private railways. Community palette values
are implementation references, not operator brand manuals.

Cross-reference before any formally branded release:
<https://en.wikipedia.org/wiki/Template:Ja-rail-color>

Keisei's former Shin-Keisei Line became the **Keisei Matsudo Line** on
1 April 2025 and is registered under its current name.

---

## Data rules

The browser never infers railway topology. Every station/line fact is authored
by hand in `lines.js` and reviewable in `questions.js`, and questions reference
line **IDs** rather than repeating names or colors, so a color can't drift out
of sync.

Run the checks after editing either file:

```sh
node tools/validate.js
```

It verifies hex format and confidence classes, that every question's answer is
among its options, that no two options share a route color, and that symbol
questions only use real operator symbols. Two checks matter most:

- For every **station** question, the answer must serve that station and **no
  distractor may** — the mistake that silently creates a question with two
  right answers.
- For every **swatch** question, all four options must be at least
  `deltaE 45` apart in CIE Lab. Perceptual just-noticeable difference is
  around 2.3, so same-family shades produce an eye test rather than a memory
  question. The bank's worst pair is currently 45.6.

---

## Question bank

129 questions across seven data-driven types:

| Type | Asks | Count |
|---|---|---:|
| `color-to-line` | Which line uses this color? | 28 |
| `line-to-color` | What color is this line? (large swatch answers) | 22 |
| `station-to-line` | Which line stops here? | 32 |
| `hub` | What would you expect to see at this interchange? | 11 |
| `pair` | A → B. Which line looks familiar? | 12 |
| `odd-one-out` | Which one does NOT belong? | 12 |
| `symbol-to-line` | `JY`, `G`, `TX` … which line? | 12 |

Two rules keep the color questions honest:

- **`color-to-line` options carry no color.** Showing each option's route color
  next to the swatch turns the question into matching a bullet against a strip,
  which needs no memory at all. Bullets stay neutral rings until the answer is
  revealed, then fill in so the player still learns which color went with which
  line.
- **`line-to-color` distractors are perceptually far apart** — enforced by the
  validator, not by hand. Do not hand-pick same-family shades for these.

Each run draws 10 on a difficulty curve — recognition, then recall, then
travel memory — and balances composition so a run is never a swatch quiz.
Consecutive runs share no questions, a run never asks about the same line
twice, and a run never repeats a question *shape* — several questions share a
prompt and an option set and differ only in the stimulus color, so two of them
together would read as the game repeating itself. Tunable at the top of `game.js`:

```js
CONFIG.curve              // difficulty per slot
CONFIG.maxColorQuestions  // ceiling on color questions per run
RANKS                     // the score → rank mapping and its flavor copy
```

No daily puzzle, no cooldown, no once-per-day gate.

---

## Result and challenge loop

The result draws a schematic rail diagram from the run itself: each correct
answer extends the trunk one station in that question's line color and is
lettered with the line's name, the way a route map letters a corridor. Each
wrong answer leaves a short neutral-gray stub and an open ring — a station you
rode past — and is deliberately left unnamed: the graphic gets shared, so
naming a miss would both spoil the question and put your worst moment on the
postcard.

The layout runs two answers per row over five rows, alternating direction. An
obvious serpentine was tried first and rejected: it puts some answers on
vertical segments, and a vertical segment has nowhere to put a name — the label
lands in the same band as the next row's and the two read as a stacked pair.
Giving every answer its own horizontal run, with the second in each row
carrying the drop to the next row as part of its own stroke, keeps the route
continuous and one color per answer while every label sits alone above its run.

Labels are charcoal rather than the route color: several route colors (Hibiya's
gray, Chuo-Sobu's yellow) have poor contrast on the off-white card, and the
stroke already carries the color.

The diagram is schematic only, generated fresh per run, and copies no real
Tokyo route geometry.

Challenge links are compact and carry no personal information:

```
?challenge=8&r=shinjuku-survivor
```

Both parameters are pattern-validated, the score is clamped to 0–10, the rank
slug must match a known rank, and every value reaches the DOM through
`textContent` — never `innerHTML`.

---

## Audio

All audio is synthesized live with the Web Audio API from an original motif.
Nothing is sampled, transcribed, MIDI-recreated or imitated.

One speaker toggle in the top bar controls everything.

**Cues** — a departure cue on start, a rising two-note "signal clear" for
correct, a muted low two-pulse for wrong, a tiny dispatch beep between
questions, and a five-note cue on the result.

**Background train bed** — an ambient layer that runs alongside the cues,
built from three synthesized parts:

| Part | How | Level |
|---|---|---|
| Rolling rumble | brown noise through a 180 Hz low-pass | quiet bed |
| Rail joints | paired band-passed ticks, one pair per bogie, jittered | the audible part on phone speakers |
| Mechanical hum | 55/110 Hz drone under a 0.07 Hz swell | barely there |

Joints are queued on a look-ahead scheduler so their timing comes from the
audio clock rather than `setInterval` drift, and the noise buffer is
cross-faded head-to-tail so the loop has no seam.

It is deliberately very quiet — measured in-browser at **RMS 0.017, peak 0.048**
(roughly -35 dBFS), which is present under headphones and unobtrusive on a
phone. Note that the rumble sits below what phone speakers reproduce, so on a
handset the rail joints carry the effect.

Ambience stops whenever the tab is hidden and is rebuilt on return. The sound
preference persists in `localStorage`, but a restored preference cannot start
audio on its own — the `AudioContext` is only created on a real user gesture,
so a returning player hears nothing until they tap the toggle or Start.

The game bundles **no** station departure melodies, platform announcements,
door chimes or ticket-gate sounds — those are commissioned works and
controlled recordings. There are no audio files in this repository at all.

Sound is off by default and the `AudioContext` is created and resumed only
after an explicit user gesture. The game is designed to be fully enjoyable
with sound off.

Note this is a deliberate departure from the spec's §16.3, which asked for the
ambient layer to be controlled separately from the cues. It is folded into the
single sound toggle at the project owner's request. Nothing plays until the
player taps, but a player who wants only the answer cues cannot currently get
them without the background bed — split `syncAmbient()` back out from
`state.soundEnabled` if that changes.

---

## Background texture

The page sits on an abstract route-network pattern — original artwork, a
160×160 SVG tile inlined as a data URI and repeated at 230px. Every path in the
tile enters and leaves at the same coordinate on the opposite edge, so it
repeats seamlessly in both directions. It is not derived from any operator's
route map.

The strokes sit at a 1.17:1 ratio against the ground, so panels (solid white)
read cleanly on top and body text is unaffected. Putting text over a texture
did tighten contrast, which surfaced a pre-existing failure — see below.

---

## Accessibility

- Semantic `<button>` throughout; keyboard and touch both work.
- Color is never the only signal — line name and operator accompany every
  colored bullet.
- Color-swatch answers are labelled "Option A/B/C/D" until resolved, so the
  answer is never leaked through assistive text, then relabelled with the line
  name on reveal.
- Correct/incorrect feedback is announced via `aria-live`.
- Touch targets are ~44px minimum.
- Every text color is checked against the *patterned* background, not just the
  flat ground. `--ink-3` (footer disclaimer, fine print, captions) was
  originally `#8E8E93`, which failed AA at 3.10:1 on the plain ground and
  2.65:1 over the pattern. It is now `#68686D` — 4.51:1 over the pattern,
  5.26:1 on the ground — the lightest value that passes while keeping the
  `--ink` → `--ink-2` → `--ink-3` hierarchy intact.
- `prefers-reduced-motion` is respected, independently of the sound setting.

---

## Brand safety

No operator logos, no official route-map artwork, no reproduced signage, no
operator photography, no official audio. Railway names and factual route
information are referenced for identification and trivia only; all layout,
artwork and sound are original. Perform a separate trademark/copyright review
before monetization or a large public launch.
