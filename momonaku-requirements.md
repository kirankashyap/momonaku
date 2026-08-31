# Tokyo Lines — v1 Game Requirements

## Suggested name for Game
momonaku - Let's incorporate the name everywhere relevant

## 1. Product summary

Build a small, polished, mobile-first browser game called **Tokyo Lines** using only **HTML + CSS + vanilla JavaScript**.

The game is for people who have recently returned from a Tokyo trip and want to test how much of Tokyo's rail system they remember.

This is **not** a timetable app, route planner, railway simulator, or daily Wordle clone.

Core emotional hook:

> "You spent your Tokyo trip staring at these colors. How much do you actually remember?"

The product should feel like:
- Tokyo railway signage
- post-trip nostalgia
- quick recognition
- playful competition between travel companions
- a beautiful, spoiler-free share result

The whole game should work as a static site with no backend.

---

## 2. Technical constraints

### Required stack

Use:
- `index.html`
- `style.css`
- `game.js`
- `questions.js`
- optionally `lines.js` for railway metadata

Do not use:
- React
- Vue
- Angular
- jQuery
- server-side code
- a database
- accounts/login
- map APIs
- external analytics for v1
- any copyrighted railway audio files

The app should be deployable directly to GitHub Pages, Cloudflare Pages, Netlify, Vercel static hosting, or equivalent.

### Browser support

Target:
- current Safari on iPhone
- current Chrome on Android
- current Chrome / Safari / Edge desktop

Game must remain playable at 320 px CSS width.

---

## 3. Core game flow

The experience has only three main states:

1. **Landing**
2. **Game**
3. **Result**

### Landing screen

Primary copy:

> **How much of Tokyo's train system do you actually remember?**

Secondary copy:

> You spent your trip staring at these colors. Let's find out.

Show several abstract railway-line strokes/pills using authentic Tokyo line colors.

CTA:

> **Start the test**

Small supporting copy:

> 10 questions · about 60 seconds

Do not require:
- name
- email
- login
- tutorial
- permissions

Optional one-tap personalization:

> Where did you stay?

Suggested choices:
- Shinjuku
- Shibuya
- Ueno
- Asakusa
- Ginza
- Tokyo Station area
- Ikebukuro
- Other / skip

This answer may be used later for one personalized question or final-result copy. It must not block gameplay.

---

## 4. Game structure

Each run should contain **10 questions**.

Questions should be sampled from a larger local question bank.

Avoid "daily puzzle" mechanics in v1.

Players may replay immediately with a newly shuffled question set.

### Difficulty curve

Questions 1–3:
- visual recognition
- easy
- confidence-building

Questions 4–7:
- line ↔ station memory
- transfers
- tourist-relevant associations

Questions 8–10:
- harder distinctions
- "which one does NOT belong?"
- line/station combinations
- visually similar or easily confused lines

The intended progression is:

**recognition → recall → travel memory → bragging rights**

---

## 5. Question types

Implement the question engine so that question type is data-driven.

### Type A — color → line

Example:

> Which Tokyo line uses this color?

Show one large color strip/circle.

Answers:
- Ginza Line
- Marunouchi Line
- Hibiya Line
- Fukutoshin Line

### Type B — line → color

Example:

> What color is the Ginza Line?

Answer choices should be large color swatches, not tiny radio buttons.

### Type C — station → line

Example:

> Which of these lines stops at Shibuya?

Answers should include line name and authentic line color.

### Type D — hub recognition

Example:

> Which one would you expect to see at Shinjuku?

### Type E — pair / trip-memory association

Example:

> Shibuya → Omotesando. Which line looks familiar?

Do not attempt real-time routing. Questions should be authored and validated manually in the question data.

### Type F — odd one out

Example:

> Which station is NOT on the Yamanote Line?

### Type G — line-symbol recognition

Examples:
- `G` → Ginza
- `M` → Marunouchi
- `JY` → Yamanote
- `TY` → Tokyu Toyoko

Use symbols only when the symbol is part of the railway operator's real passenger-information system.

---

## 6. Scoring

Base score:
- 1 point per correct answer
- total: 0–10

Also track:
- longest correct streak
- response time per question
- which operators the user recognized
- which line colors they got correct
- which questions were missed

Do not overcomplicate score weighting in v1.

### Rank system

Use playful Tokyo-travel ranks.

Suggested initial mapping:

| Score | Rank |
|---|---|
| 0–2 | Lost at Shinjuku |
| 3–4 | Google Maps Tourist |
| 5–6 | Platform Regular |
| 7–8 | Shinjuku Survivor |
| 9 | Station Master |
| 10 | JR Employee? |

These labels are intentionally humorous and not official railway designations.

Allow ranks to be edited from one config object.

---

## 7. Visual language

The UI should be inspired by **railway wayfinding**, not by anime, cyberpunk Tokyo, neon nightlife, or generic Japanese visual stereotypes.

### Use these motifs

- thick colored route strokes
- circular station dots
- interchange nodes
- station-code-style chips
- clear bilingual-style typography hierarchy
- generous white / off-white background
- dark charcoal text
- subtle gray infrastructure lines
- rectangular information panels
- rounded line-symbol circles/pills where appropriate

### Do not

- copy operator logos
- copy a complete official Tokyo rail map
- use official map artwork as a background
- reproduce station signage pixel-for-pixel
- use JR / Tokyo Metro / Toei corporate logos as decorative assets

The game should be **inspired by railway information design**, not falsely appear to be an official railway product.

Add a small footer disclaimer:

> Unofficial fan-made travel memory game. Not affiliated with JR East, Tokyo Metro, Toei Transportation, or other railway operators.

---

## 8. Railway color policy — very important

### Rule

**Never invent, eyeball, approximate, brighten, darken, or replace a line color inside gameplay.**

All line colors must come from the registry below.

Keep the canonical color in JavaScript, for example:

```js
{
  id: "metro-ginza",
  operator: "Tokyo Metro",
  name: "Ginza Line",
  symbol: "G",
  color: "#FF9500",
  confidence: "high",
  sourceClass: "published-digital-reference"
}
```

For UI states such as hover/disabled/selected, do **not** modify the canonical line color. Instead alter:
- opacity
- outline
- border
- surrounding neutral background
- scale
- shadow

This preserves color recognition accuracy.

### Important provenance note

Rail operators are inconsistent about publishing official sRGB/HEX values.

For Tokyo Metro, recent digital references are well established.

For many JR/private railway lines, the operator clearly specifies a line color in maps/signage but may not publish an official web HEX value. In those cases the registry below uses a widely used digital representation from route-map / station-numbering references and community-maintained railway palette sources.

Therefore each entry has a confidence class:

- **HIGH** — strong published digital value / consistently documented
- **MEDIUM** — operator-defined line color, HEX derived from widely used digital references
- **VERIFY** — value should be checked against the latest operator brand/route-map material before a public commercial release.  Verify against https://en.wikipedia.org/wiki/Template:Ja-rail-color

The AI implementation must preserve this metadata.

---

# 9. Canonical line-color registry

## 9.1 Tokyo Metro

Use these values exactly:

| Operator | Line | Code | HEX | Confidence |
|---|---|---:|---:|---|
| Tokyo Metro | Ginza | G | `#FF9500` | HIGH |
| Tokyo Metro | Marunouchi | M | `#F62E36` | HIGH |
| Tokyo Metro | Hibiya | H | `#B5B5AC` | HIGH |
| Tokyo Metro | Tozai | T | `#009BBF` | HIGH |
| Tokyo Metro | Chiyoda | C | `#00BB85` | HIGH |
| Tokyo Metro | Yurakucho | Y | `#C1A470` | HIGH |
| Tokyo Metro | Hanzomon | Z | `#8F76D6` | HIGH |
| Tokyo Metro | Namboku | N | `#00AC9B` | HIGH |
| Tokyo Metro | Fukutoshin | F | `#9C5E31` | HIGH |

These are the modern color set used in digital references following Tokyo Metro's 2014-era color refresh.

---

## 9.2 Toei Subway and Tokyo Metropolitan transit

| Operator | Line | Code | HEX | Confidence |
|---|---|---:|---:|---|
| Toei Subway | Asakusa | A | `#E85298` | HIGH |
| Toei Subway | Mita | I | `#0079C2` | HIGH |
| Toei Subway | Shinjuku | S | `#6CBB5A` | HIGH |
| Toei Subway | Oedo | E | `#B6007A` | HIGH |
| Toei | Tokyo Sakura Tram / Toden Arakawa | SA | `#D75B80` | MEDIUM |
| Toei | Nippori–Toneri Liner | NT | `#D53A77` | MEDIUM |

Note: some newer map-design systems use slightly different rendered values for Toei route graphics. For gameplay recognition, keep this registry stable unless the project owner deliberately updates it after checking current Toei design materials.

---

## 9.3 JR East — Tokyo / Greater Tokyo lines

Use the following game-facing route colors.

| Operator | Line / service family | Code | HEX | Confidence |
|---|---|---:|---:|---|
| JR East | Yamanote Line | JY | `#9ACD32` | MEDIUM |
| JR East | Keihin-Tohoku / Negishi | JK | `#00BFFF` | MEDIUM |
| JR East | Chuo Line Rapid / Chuo Main / Ome / Itsukaichi family | JC | `#FF4500` | MEDIUM |
| JR East | Chuo-Sobu Local | JB | `#FFD700` | MEDIUM |
| JR East | Saikyo Line | JA | `#2E8B57` | MEDIUM |
| JR East | Shonan-Shinjuku Line | JS | `#FF0000` | MEDIUM |
| JR East | Keiyo Line | JE | `#DC143C` | MEDIUM |
| JR East | Musashino Line | JM | `#FF4500` | MEDIUM |
| JR East | Joban Rapid | JJ | `#3CB371` | MEDIUM |
| JR East | Joban Local | JL | `#808080` | MEDIUM |
| JR East | Yokosuka / Sobu Rapid / Narita family | JO | `#0070B9` | MEDIUM |
| JR East | Tokaido / Ito family | JT | `#FFA500` | MEDIUM |
| JR East | Utsunomiya / Takasaki family | JU | `#FFA500` | MEDIUM |
| JR East | Yokohama Line | JH | `#9ACD32` | MEDIUM |
| JR East | Nambu Line | JN | `#F2D01F` | MEDIUM |
| JR East | Tsurumi Line | JI | `#F2D01F` | MEDIUM |
| JR East | Ueno-Tokyo Line service | — | `#91268F` | VERIFY |
| JR East | Sagami Line | — | `#009793` | VERIFY |
| JR East | Kawagoe Line | — | `#A6A9AB` | VERIFY |
| JR East | Hachiko Line | — | `#A09D95` | VERIFY |

### JR color warning

JR East route maps are authoritative for **which color belongs to which line**, but an official public HEX specification is not consistently exposed. Before a commercial or formally branded release, compare these digital values against the latest JR East metropolitan route-map assets.

For the actual v1 quiz, prioritize:
- Yamanote
- Chuo Rapid
- Chuo-Sobu Local
- Keihin-Tohoku
- Saikyo
- Shonan-Shinjuku
- Keiyo
- Yokosuka
- Tokaido
- Joban

These are more likely to be remembered by visitors.

---

## 9.4 Tokyu

| Operator | Line | Code | HEX | Confidence |
|---|---|---:|---:|---|
| Tokyu | Toyoko | TY | `#DA0042` | MEDIUM |
| Tokyu | Meguro | MG | `#009CD2` | MEDIUM |
| Tokyu | Shin-Yokohama | SH | `#890D84` | MEDIUM |
| Tokyu | Den-en-toshi | DT | `#20A288` | MEDIUM |
| Tokyu | Oimachi | OM | `#F18C43` | MEDIUM |
| Tokyu | Ikegami | IK | `#EE86A7` | MEDIUM |
| Tokyu | Tokyu Tamagawa | TM | `#AE0079` | MEDIUM |
| Tokyu | Setagaya | SG | `#FCC70D` | MEDIUM |

Optional connected lines:

| Operator | Line | Code | HEX | Confidence |
|---|---|---:|---:|---|
| Yokohama Minatomirai Railway | Minatomirai | MM | `#19559F` | MEDIUM |
| Yokohama Minatomirai Railway / Tokyu operation | Kodomonokuni | KD | `#0068B7` | VERIFY |

---

## 9.5 Keio

| Operator | Line family | Code | HEX | Confidence |
|---|---|---:|---:|---|
| Keio | Keio / New / Sagamihara / Takao and branches | KO | `#E3379F` | MEDIUM |
| Keio | Inokashira | IN | `#1A407B` | MEDIUM |

For tourist questions, distinguish **Keio Line family** from **Inokashira Line** rather than testing obscure branches.

---

## 9.6 Odakyu

| Operator | Line family | Code | HEX | Confidence |
|---|---|---:|---:|---|
| Odakyu | Odawara | OH | `#2683CE` | MEDIUM |
| Odakyu | Enoshima | OE | `#2683CE` | MEDIUM |
| Odakyu | Tama | OT | `#2683CE` | MEDIUM |

The game may treat these as the **Odakyu blue family** unless a question explicitly concerns the branch name.

---

## 9.7 Tobu

| Operator | Line family | Code | HEX | Confidence |
|---|---|---:|---:|---|
| Tobu | Skytree / Kameido / Daishi | TS | `#005AAA` | MEDIUM |
| Tobu | Isesaki / Sano / Kiryu / Koizumi | TI | `#DC143C` | MEDIUM |
| Tobu | Nikko / Utsunomiya / Kinugawa | TN | `#FFA500` | MEDIUM |
| Tobu | Urban Park | TD | `#00BFFF` | MEDIUM |
| Tobu | Tojo / Ogose | TJ | `#004098` | MEDIUM |

For a Tokyo-tourist v1, prioritize **Skytree Line** and **Tojo Line**.

---

## 9.8 Seibu

| Operator | Line family | Code | HEX | Confidence |
|---|---|---:|---:|---|
| Seibu | Ikebukuro / Chichibu / Yurakucho / Toshima / Sayama | SI | `#ED772D` | MEDIUM |
| Seibu | Shinjuku / Haijima | SS | `#00A6BF` | MEDIUM |
| Seibu | Tamako | ST | `#FAAA27` | VERIFY |
| Seibu | Kokubunji / Seibuen | SK | `#34B559` | VERIFY |
| Seibu | Tamagawa | SW | `#ED772D` | VERIFY |
| Seibu | Yamaguchi / Leo Liner | SY | `#EF473D` | VERIFY |

For a tourist v1, prioritize **Seibu Ikebukuro** and **Seibu Shinjuku**.

---

## 9.9 Keisei / airport corridor

| Operator | Line family | Code | HEX | Confidence |
|---|---|---:|---:|---|
| Keisei | Main / Oshiage / Kanamachi / Chiba / Chihara / Higashi-Narita family | KS | `#005AAA` | MEDIUM |
| Keisei | Narita SKY ACCESS | KS | `#FF8620` | MEDIUM |
| Keisei | Matsudo Line | KS | `#FF69B4` | VERIFY |
| Hokuso Railway | Hokuso Line | HS | `#00BFFF` | MEDIUM |

### Current-name requirement

The former **Shin-Keisei Line** became the **Keisei Matsudo Line on 1 April 2025**.

Do not label it "Shin-Keisei Line" as the primary current name.

If needed in trivia/history:

> Keisei Matsudo Line (formerly Shin-Keisei Line)

---

## 9.10 Keikyu

| Operator | Line family | Code | HEX | Confidence |
|---|---|---:|---:|---|
| Keikyu | Main / Airport / Daishi / Zushi / Kurihama | KK | `#32CAE2` | MEDIUM |

Note: some references render the Keikyu route color as `#00BFFF`. Keep `#32CAE2` as the v1 registry value for consistency and mark it for operator-source verification before a commercial release.

For the game, the **Airport Line / Haneda association** is much more useful than testing branch details.

---

## 9.11 Sotetsu

| Operator | Line family | Code | HEX | Confidence |
|---|---|---:|---:|---|
| Sotetsu | Main / Izumino / Shin-Yokohama | SO | `#0071C1` | MEDIUM |

Some general references use a darker corporate/line symbol value. The project should treat this as **VERIFY** if Sotetsu becomes a major question category.

---

## 9.12 Other Tokyo-area lines worth supporting

| Operator | Line | Code | HEX | Confidence |
|---|---|---:|---:|---|
| Tokyo Waterfront Area Rapid Transit | Rinkai Line | R | `#00418E` | VERIFY |
| Yurikamome | Yurikamome | U | `#1662B8` | VERIFY |
| Tokyo Monorail | Haneda Airport Line | MO | `#000080` | MEDIUM |
| Metropolitan Intercity Railway | Tsukuba Express | TX | `#000084` | MEDIUM |
| Toyo Rapid Railway | Toyo Rapid Line | TR | `#0AAA3C` | VERIFY |
| Saitama Railway | Saitama Rapid Railway | SR | `#345CAA` | VERIFY |
| Tama Monorail | Tama Toshi Monorail | TT | `#27625E` | VERIFY |
| Enoshima Electric Railway | Enoden | EN | `#F6BE18` | VERIFY |
| Shonan Monorail | Enoshima Line | — | `#800000` | VERIFY |
| Chiba Urban Monorail | Chiba Monorail | CM | `#2843BA` | VERIFY |

### Rinkai / Yurikamome caution

Different public/community references expose different digital blue values for these systems.

For example:
- Rinkai is often represented as either a deep navy or brighter cyan in different contexts.
- Yurikamome has multiple historical/digital representations.

Therefore keep these entries tagged **VERIFY**, and do not use them in a "guess the exact shade" question until checked against the current operator signage/brand assets.

---

# 10. Recommended v1 question-color subset

Although the app should have the larger registry above, the first public question bank should focus on lines that a typical Tokyo visitor is likely to have encountered.

### Version 1 — ONLY include

Tokyo Metro:
- Ginza
- Marunouchi
- Hibiya
- Tozai
- Chiyoda
- Yurakucho
- Hanzomon
- Namboku
- Fukutoshin

Toei:
- Asakusa
- Mita
- Shinjuku
- Oedo

JR:
- Yamanote
- Chuo Rapid
- Chuo-Sobu Local
- Keihin-Tohoku
- Saikyo
- Shonan-Shinjuku
- Keiyo
- Yokosuka
- Tokaido

Private / airport / tourist-heavy:
- Keio
- Rinkai
- Tokyo Monorail
- Tsukuba Express


# 11. Data architecture

Create a single source of truth:

```js
export const LINES = {
  "metro-ginza": {
    operator: "Tokyo Metro",
    name: "Ginza Line",
    shortName: "Ginza",
    symbol: "G",
    color: "#FF9500",
    confidence: "high",
    touristPriority: 1
  },

  "jr-yamanote": {
    operator: "JR East",
    name: "Yamanote Line",
    shortName: "Yamanote",
    symbol: "JY",
    color: "#9ACD32",
    confidence: "medium",
    touristPriority: 1
  }
};
```

Questions should refer to line IDs rather than repeating names/colors:

```js
{
  id: "color-ginza-001",
  type: "color-to-line",
  prompt: "Which line uses this color?",
  lineId: "metro-ginza",
  options: [
    "metro-ginza",
    "metro-marunouchi",
    "metro-hibiya",
    "metro-fukutoshin"
  ],
  difficulty: 1,
  tags: ["color", "metro"]
}
```

This prevents inconsistent colors.

---

# 12. Station/question data quality

Do not generate station-line relationships at runtime.

Store validated facts in local data.

For each station used in trivia, store:

```js
{
  id: "shibuya",
  name: "Shibuya",
  lines: [
    "jr-yamanote",
    "jr-saikyo",
    "jr-shonan-shinjuku",
    "metro-ginza",
    "metro-hanzomon",
    "metro-fukutoshin",
    "tokyu-toyoko",
    "tokyu-denentoshi",
    "keio-inokashira"
  ]
}
```

Question authoring rule:

**Every station/line factual question must be manually reviewable in `questions.js`.**

Do not ask the browser to infer railway topology.

---

# 13. Result screen

The result is the most important viral surface.

It should not merely show:

> 8/10

Instead show a personalized mini railway diagram made from the player's answer history.

Example concept:

```text
TOKYO LINES

8 / 10

●━━━━●━━━━●
     ┃
     ●━━━━●
          ┃
          ●

SHINJUKU SURVIVOR

Longest streak: 5
```

Each line is a train line that they answered a question about.  Each correct answer adds a dot.  Each wrong answer adds a `x` may be?

### Mini-map rules

- schematic, not geographic
- generated from the user's 10 answers
- each correct answer may extend the diagram in that question's line color
- incorrect answers may create a short neutral-gray branch / missed station
- no answer text or spoilers
- no real Tokyo route geometry
- no official railway map copied

The result should look attractive enough that a user wants to screenshot/share it.

---

# 14. Viral challenge loop

Primary result CTA:

> **Challenge your Tokyo crew**

Secondary CTA:

> Play again

Do not use "Share your score" as the primary copy.

### Challenge URL

Support a compact URL payload, for example:

```text
?challenge=8&r=shinjuku-survivor
```

Do not put personally identifying information in the URL.

When a recipient opens a challenge link, landing copy may become:

> **Score to beat: 8/10**

or:

> Your friend remembers Tokyo pretty well. Can you beat 8?

After the recipient finishes:

> **YOU 9 — 8 FRIEND**

Then:

> **Send it back 😈**

### Security

Validate all URL query parameters.

Clamp challenge score to `0..10`.

Never inject query-string values directly with `innerHTML`.

Use `textContent`.

---

# 15. Sharing

Use the Web Share API when available:

```js
if (navigator.share) {
  await navigator.share({
    title: "Tokyo Lines",
    text: shareText,
    url: challengeUrl
  });
}
```

Fallback:
- show share text
- allow copying via a normal button where supported
- always keep the challenge URL visible/selectable as a fallback

Suggested share text:

```text
TOKYO LINES

8/10 — Shinjuku Survivor 🚉

I survived Tokyo's train colors.
Can you beat me?
```

The generated schematic/result visual should remain spoiler-free.

---

# 16. Sound design

## Goal

Sound should make the game feel like a Tokyo station **without copying any real station melody, announcement, ticket-gate sound, or railway recording**.

Audio must be optional and muted by default until the user interacts, to comply with browser autoplay restrictions.

Provide a clearly visible sound toggle.

Persist sound preference only in local in-memory state for v1, or `localStorage` if desired.

---

## 16.1 Do NOT use actual departure melodies

Do not download, sample, transcribe, re-record, interpolate, MIDI-recreate, or closely imitate:
- JR East station departure melodies
- Tokyo Metro station departure melodies
- operator-owned station chimes
- named songs used at individual stations
- recorded platform announcements
- recorded door chimes
- Suica/PASMO gate sounds
- YouTube recordings of stations

Reason:

Railway departure melodies are often commissioned musical works and/or controlled recordings.

JR East publicly states that it generally cannot authorize individual use outside legally permitted copyright uses, and provides a licensing route for corporate/commercial projects involving JR-controlled melodies.

Tokyo Metro also publicly documents commissioned departure melodies, including melodies produced for individual lines and stations.

Therefore v1 should use **original synthesized audio only**.

---

## 16.2 Recommended original audio language

Use the browser Web Audio API.

Create a tiny `AudioManager` module.

### A. Start-game "departure cue"

Original 3-note cue:
- bright
- short
- clean
- about 500–750 ms total
- major/pentatonic feel
- no melodic sequence copied from a real station

Example design direction only:

- note 1: medium
- note 2: higher
- note 3: resolved slightly lower
- soft sine/triangle blend
- light bell-like decay

Do not hard-code a famous Japanese station tune.

### B. Correct answer

A short upward two-note "signal clear" sound.

Duration:
- 120–250 ms

Use:
- sine or triangle oscillator
- quick decay
- no spoken voice

### C. Incorrect answer

A muted low two-pulse signal.

Avoid:
- harsh buzzer
- game-show fail horn

The mood should remain friendly.

### D. Next-question transition

Optional:
- tiny "door close / dispatch" inspired pulse
- two original electronic beeps
- 100–200 ms
- do not replicate a train door sound

### E. Final score

Play a slightly richer original 4–5 note cue derived from the same custom sound palette.

The game's own sound motif should become recognizable over time.

---

## 16.3 Optional ambient layer

Do not use recorded station ambience unless you own or license it.

If ambiance is desired, synthesize it:
- very low-volume filtered noise
- faint mechanical hum
- extremely subtle
- automatically stop when page loses visibility

Default: OFF.

Do not create constant audio that annoys mobile users.

---

## 16.4 Optional voice element

Avoid imitating real station announcers.

If a voice feature is added later, use:
- browser `speechSynthesis`
- generic phrases created for the game
- user opt-in

Possible original phrase:

> "Next stop: your Tokyo memory."

Do not reproduce recognizable operator announcement scripts or a specific announcer's voice.

Because installed speech voices vary by OS/browser, voice should never be required for gameplay.

---

# 17. Audio implementation requirements

Use one AudioContext and reuse it.

Only create/resume the AudioContext after a user gesture.

Example architecture:

```js
class AudioManager {
  constructor() {
    this.enabled = false;
    this.ctx = null;
  }

  async enable() {
    if (!this.ctx) {
      this.ctx = new AudioContext();
    }
    await this.ctx.resume();
    this.enabled = true;
  }

  playCorrect() {}
  playWrong() {}
  playDeparture() {}
  playResult() {}
}
```

Respect:
- `prefers-reduced-motion` for animation
- user sound preference independently of animation
- tab visibility (`visibilitychange`) for any ambient sound

No external audio dependency is needed for v1.

---

# 18. Animation

Use subtle railway-inspired transitions.

Good:
- colored line grows from one station node to another
- station dot pops into place
- transfer node expands slightly
- next question enters like a destination panel update

Avoid:
- confetti everywhere
- spinning cards
- casino effects
- excessive bounce
- neon glows
- particle explosions

Animation should support the transit-map metaphor.

Respect `prefers-reduced-motion`.

---

# 19. Accessibility

Do not rely on color alone.

Every color answer must have:
- visible line name where appropriate, OR
- an accessible `aria-label`

For "choose the color" questions, screen-reader labels should say:
- "Option A"
- or the line-associated answer label if revealing it is acceptable

Do not expose the correct answer through accessibility text before selection.

Use:
- semantic `<button>`
- keyboard focus styles
- minimum ~44 px touch targets
- sufficient contrast
- `aria-live` for "Correct" / "Incorrect" feedback

Some authentic railway colors have poor contrast with white.

Therefore text color must be chosen independently for accessibility while the route color itself remains unchanged.

Use a helper:

```js
getReadableTextColor(hex)
```

This helper may choose black or white foreground but must never alter the route color.

---

# 20. Responsive design

Primary target: mobile portrait.

At narrow width:
- one question per view
- answer buttons stacked or 2×2 for color swatches
- no horizontal page scrolling
- score/progress compact at top

Desktop:
- center game in a readable column
- allow visual rail diagram to use extra width
- do not stretch controls excessively

---

# 21. Performance

Target:
- no framework bundle
- no large images
- no external map tiles
- no audio downloads
- first meaningful UI should appear immediately
- total custom JS/CSS ideally well under a few hundred KB

All question/color data should be local.

---

# 22. State model

Suggested state:

```js
const state = {
  screen: "landing",
  questions: [],
  currentIndex: 0,
  answers: [],
  score: 0,
  currentStreak: 0,
  longestStreak: 0,
  startedAt: null,
  challengeScore: null,
  stayArea: null,
  soundEnabled: false
};
```

An answer item may look like:

```js
{
  questionId: "color-ginza-001",
  lineId: "metro-ginza",
  correct: true,
  selectedId: "metro-ginza",
  responseMs: 1820
}
```

---

# 23. Replay logic

"Play again" should:
- select another 10-question set
- avoid repeating as many questions from the immediately previous run as practical
- reset score/streak
- preserve challenge context only if intentional
- preserve sound preference

No artificial cooldown.

No once-per-day restriction.

---

# 24. Question-bank target

Initial target:
- minimum 60 questions
- ideally 100+

Recommended distribution:

- 25% color → line
- 20% line → color
- 25% station → line
- 10% station code / symbol
- 10% odd-one-out
- 10% travel-memory / pair questions

Avoid making the entire game a color swatch quiz.

The line colors are the visual hook; travel memory is the emotional hook.

---

# 25. Content tone

Tone:
- warm
- playful
- mildly teasing
- tourist-aware
- concise

Good examples:

> You definitely looked up from Google Maps.

> Shinjuku didn't defeat you after all.

> You remember the colors better than the station exits.

> Somewhere, a platform sign is proud of you.

Avoid:
- claiming the player is actually a Tokyo local
- ridiculing inexperienced travelers
- overly meme-heavy copy
- stereotypes about Japanese people

---

# 26. Legal / brand-safety requirements

This is an unofficial game.

Do not imply endorsement.

Do not use railway logos unless separately reviewed and licensed/allowed.

Do not copy official route-map artwork.

Do not reproduce official station audio.

Do not use photos pulled from operator websites as game assets.

Railway names and factual route information can be referenced for identification/trivia, but the presentation should be original.

Before monetization or a large public launch, perform a separate trademark/copyright review.

---

# 27. Source/provenance notes used to prepare this specification

The implementation AI should treat the line registry above as the build source of truth, but the human owner should retain these provenance notes.

### Tokyo Metro

Tokyo Metro states that its lines are displayed using line colors and symbols in station sign systems.

Tokyo Metro's current line-color set is corroborated by contemporary Japanese digital color references:
- Ginza `#FF9500`
- Marunouchi `#F62E36`
- Hibiya `#B5B5AC`
- Tozai `#009BBF`
- Chiyoda `#00BB85`
- Yurakucho `#C1A470`
- Hanzomon `#8F76D6`
- Namboku `#00AC9B`
- Fukutoshin `#9C5E31`

Useful sources:
- Tokyo Metro FAQ: https://ssl.tokyometro.jp/support/faq_answer?faqno=OpenFAQ-001712&lang=en
- Tokyo Metro passenger information: https://www.tokyometro.jp/en/tips/before.html
- Digital metro color reference: https://www.colordic.org/m

### Toei

Widely documented digital values:
- Asakusa `#E85298`
- Mita `#0079C2`
- Shinjuku `#6CBB5A`
- Oedo `#B6007A`

Cross-check against current Toei route-map/signage design before a commercial release.

### JR East

Use current JR East metropolitan route maps as the factual authority for line identity/color association.

JR East route maps:
- https://www.jreast.co.jp/en/e/routemaps/bystation.html
- current Japanese route-map index: https://www.jreast.co.jp/en/map/

Because official public HEX specifications are not consistently exposed, many JR HEX values in this document are digital palette representations rather than a claim of proprietary brand-spec precision.

### Private railways

The registry consolidates route-map / station-numbering colors from the operators plus contemporary railway-map digital references.

A useful community-maintained comparison source is Rail Map Generator's Greater Tokyo palette:
- https://github.com/railmapgen/rmg-palette/issues/2151

Treat community palette values as implementation references, not as legal/operator brand manuals.

### Current Keisei naming

Keisei's current map includes the **Keisei Matsudo Line** following the 1 April 2025 integration of Shin-Keisei.

Current map:
- https://www.keisei.co.jp/keisei/tetudou/railmap/railmap.pdf

### Audio / copyright

JR East FAQ regarding departure-melody use:
- https://jreastfaq.jreast.co.jp/faq/show/3784

Tokyo Metro examples confirming commissioned/original departure melodies:
- Tozai Line melodies: https://www.tokyometro.jp/news/2015/673.html
- Hanzomon Line melodies: https://www.tokyometro.jp/news/2018/193226.html
- Namboku Line melodies: https://www.tokyometro.jp/news/2015/661.html

General Japanese music copyright explanation:
- JASRAC: https://www.jasrac.or.jp/en/about/copyright/

---

# 28. Definition of done for v1

The v1 is ready when:

- [ ] loads as a static HTML/CSS/JS site
- [ ] works well on iPhone and Android
- [ ] has at least 60 validated questions
- [ ] each run contains 10 questions
- [ ] questions use the centralized line registry
- [ ] authentic line colors are never modified for gameplay
- [ ] user receives immediate correct/incorrect feedback
- [ ] result includes score + playful rank
- [ ] result generates a unique schematic railway-style visual
- [ ] challenge score can be encoded in a share URL
- [ ] recipient can see "score to beat"
- [ ] replay works with a newly shuffled set
- [ ] audio toggle works
- [ ] all audio is synthesized/original
- [ ] no real railway melodies or recordings are bundled
- [ ] keyboard and touch input work
- [ ] reduced-motion preference is respected
- [ ] no account/backend is required
- [ ] unofficial/non-affiliation disclaimer is visible
- [ ] game contains no "today's puzzle" or daily-gating mechanics

---

# 29. Build priority

If implementation time is limited, prioritize in this exact order:

1. satisfying question interaction
2. authentic line-color handling
3. good mobile typography/layout
4. result/rank experience
5. share/challenge loop
6. schematic result graphic
7. original audio cues
8. extra question types
9. personalization
10. advanced animation

The game should be fun and shareable even with sound turned off.
