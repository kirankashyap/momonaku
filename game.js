/* momonaku — Tokyo Lines
 * Vanilla JS. No framework, no backend, no accounts, no daily gating.
 * Depends on lines.js (LINES, STATIONS) and questions.js (QUESTIONS).
 */
(function () {
  "use strict";

  /* ==================================================================
   * CONFIG — everything tunable lives here
   * ================================================================== */

  const CONFIG = {
    questionsPerRun: 10,
    // ceiling on color-to-line + line-to-color per run: the colors are the
    // visual hook, but travel memory is the emotional one
    maxColorQuestions: 4,
    // how many of each difficulty band, in order: recognition -> recall -> hard
    curve: [1, 1, 1, 2, 2, 2, 2, 3, 3, 3],
    // line IDs used for the landing-screen route strokes
    heroLines: [
      "metro-ginza", "jr-yamanote", "metro-marunouchi", "metro-tozai",
      "toei-oedo", "metro-fukutoshin", "jr-chuo-rapid", "metro-hanzomon"
    ],
    stayAreas: [
      { id: "shinjuku",  label: "Shinjuku"     },
      { id: "shibuya",   label: "Shibuya"      },
      { id: "ueno",      label: "Ueno"         },
      { id: "asakusa",   label: "Asakusa"      },
      { id: "ginza",     label: "Ginza"        },
      { id: "tokyo",     label: "Tokyo Station area" },
      { id: "ikebukuro", label: "Ikebukuro"    },
      { id: "other",     label: "Other / skip" }
    ]
  };

  /* Playful, unofficial ranks. Not railway designations. Edit freely. */
  const RANKS = [
    { min: 0,  max: 2,  slug: "lost-at-shinjuku",   label: "Lost at Shinjuku",
      flavor: "Shinjuku has 200-odd exits. You met most of them the hard way." },
    { min: 3,  max: 4,  slug: "google-maps-tourist", label: "Google Maps Tourist",
      flavor: "You got everywhere. You just never looked up." },
    { min: 5,  max: 6,  slug: "platform-regular",    label: "Platform Regular",
      flavor: "You remember the colors better than the station exits." },
    { min: 7,  max: 8,  slug: "shinjuku-survivor",   label: "Shinjuku Survivor",
      flavor: "Shinjuku didn't defeat you after all." },
    { min: 9,  max: 9,  slug: "station-master",      label: "Station Master",
      flavor: "You definitely looked up from Google Maps." },
    { min: 10, max: 10, slug: "jr-employee",         label: "JR Employee?",
      flavor: "Somewhere, a platform sign is proud of you." }
  ];

  const TYPE_LABELS = {
    "color-to-line":  "Color",
    "line-to-color":  "Color",
    "station-to-line":"Station",
    "hub":            "Interchange",
    "pair":           "Trip memory",
    "odd-one-out":    "Odd one out",
    "symbol-to-line": "Line symbol"
  };

  const CORRECT_COPY = ["Correct", "Correct", "That's the one", "Yes — clear signal"];
  const WRONG_COPY   = ["Not quite", "Close, but no", "Missed that one", "Wrong platform"];

  /* ==================================================================
   * State
   * ================================================================== */

  const state = {
    screen: "landing",
    questions: [],
    currentIndex: 0,
    answers: [],
    score: 0,
    currentStreak: 0,
    longestStreak: 0,
    startedAt: null,
    questionStartedAt: null,
    challengeScore: null,
    challengeRank: null,
    stayArea: null,
    soundEnabled: false,
    locked: false,
    lastRunIds: []
  };

  const el = (id) => document.getElementById(id);
  const dom = {};
  ["topbar","qcount","soundToggle","progress","railArt","challengeBanner",
   "challengeHeadline","challengeSub","stayGrid","startBtn","qIndex","qType","qprompt",
   "stimulus","options","feedback","nextBtn","resultScore","resultRank","resultFlavor",
   "minimap","resultStats","versus","versusLine","versusSub","challengeBtn","replayBtn",
   "sharePanel","shareText","shareUrl","copyBtn","shareStatus","reviewList"
  ].forEach((id) => { dom[id] = el(id); });

  const screens = {
    landing: el("screen-landing"),
    game:    el("screen-game"),
    result:  el("screen-result")
  };

  const prefersReducedMotion = () =>
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ==================================================================
   * Color helpers
   *
   * getReadableTextColor picks a legible FOREGROUND for text sitting on a
   * route color. It never alters the route color itself — that stays exactly
   * as published in the registry.
   * ================================================================== */

  function srgbToLinear(c) {
    c /= 255;
    return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  }

  function relativeLuminance(hex) {
    const m = /^#?([0-9a-f]{6})$/i.exec(hex);
    if (!m) return 1;
    const n = parseInt(m[1], 16);
    return 0.2126 * srgbToLinear((n >> 16) & 255) +
           0.7152 * srgbToLinear((n >> 8) & 255) +
           0.0722 * srgbToLinear(n & 255);
  }

  function contrastRatio(lumA, lumB) {
    const hi = Math.max(lumA, lumB), lo = Math.min(lumA, lumB);
    return (hi + 0.05) / (lo + 0.05);
  }

  /* Returns "#FFFFFF" or the ink charcoal — whichever reads better on `hex`. */
  function getReadableTextColor(hex) {
    const bg = relativeLuminance(hex);
    const onWhite = contrastRatio(bg, relativeLuminance("#FFFFFF"));
    const onInk   = contrastRatio(bg, relativeLuminance("#1C1C1E"));
    return onInk >= onWhite ? "#1C1C1E" : "#FFFFFF";
  }

  /* ==================================================================
   * AudioManager — 100% synthesized. No sampled, transcribed or imitated
   * railway melody, chime, gate sound or announcement. Original motif only.
   * ================================================================== */

  class AudioManager {
    constructor() {
      this.enabled = false;
      this.ctx = null;
    }

    async enable() {
      try {
        const Ctx = window.AudioContext || window.webkitAudioContext;
        if (!Ctx) return false;
        if (!this.ctx) this.ctx = new Ctx();
        if (this.ctx.state === "suspended") await this.ctx.resume();
        this.enabled = true;
        return true;
      } catch (err) {
        this.enabled = false;
        return false;
      }
    }

    disable() {
      this.stopAmbient();
      this.enabled = false;
    }

    /* ----------------------------------------------------------------
     * Ambient layer — a train you can almost hear, never one you can
     * identify. Three synthesized parts, no recording of any kind:
     *   1. rolling rumble  — brown noise under a low-pass, the bed
     *   2. rail joints     — paired noise ticks, one per bogie passing
     *   3. mechanical hum  — a quiet low drone with a slow swell
     * Off by default, deliberately quiet, and torn down whenever the tab
     * is hidden so nothing runs in the background.
     * ---------------------------------------------------------------- */

    /* One brown-noise buffer, head cross-faded into the tail so it loops
     * without a seam. Generated once and reused by every ambient part. */
    _noiseBuffer() {
      if (this._noise) return this._noise;
      const ctx = this.ctx;
      const len = Math.floor(ctx.sampleRate * 4);
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const d = buf.getChannelData(0);
      let last = 0;
      for (let i = 0; i < len; i++) {
        const white = Math.random() * 2 - 1;
        last = (last + 0.02 * white) / 1.02;
        d[i] = last * 3.5;
      }
      const fade = Math.floor(ctx.sampleRate * 0.3);
      for (let i = 0; i < fade; i++) {
        const t = i / fade;
        d[i] = d[i] * t + d[len - fade + i] * (1 - t);
      }
      this._noise = buf;
      return buf;
    }

    /* One rail joint: a short band-passed tick, not a sampled click. */
    _tick(time, peak) {
      const ctx = this.ctx;
      const src = ctx.createBufferSource();
      src.buffer = this._noiseBuffer();

      const bp = ctx.createBiquadFilter();
      bp.type = "bandpass";
      bp.frequency.setValueAtTime(1500 + Math.random() * 700, time);
      bp.Q.setValueAtTime(1.1, time);

      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, time);
      g.gain.exponentialRampToValueAtTime(peak, time + 0.004);
      g.gain.exponentialRampToValueAtTime(0.0001, time + 0.06);

      src.connect(bp); bp.connect(g); g.connect(this._ambientGain);
      src.start(time, Math.random() * 3, 0.1);
      src.stop(time + 0.12);
    }

    /* Look-ahead scheduler: queue joints slightly into the future so their
     * timing comes from the audio clock, not from setInterval drift. */
    _pumpTicks() {
      if (!this._ambientGain) return;
      const horizon = this.ctx.currentTime + 0.7;
      while (this._nextTick < horizon) {
        const t = this._nextTick;
        this._tick(t, 0.05);                              // leading axle
        this._tick(t + 0.085 + Math.random() * 0.012, 0.034);  // trailing axle
        this._nextTick = t + 0.58 + Math.random() * 0.1;
      }
    }

    startAmbient() {
      if (!this.enabled || !this.ctx || this._ambientGain) return;
      const ctx = this.ctx;

      const master = ctx.createGain();
      master.gain.setValueAtTime(0.0001, ctx.currentTime);
      master.gain.linearRampToValueAtTime(1, ctx.currentTime + 1.6);  // fade in
      master.connect(ctx.destination);
      this._ambientGain = master;

      // 1. rolling rumble
      const rumble = ctx.createBufferSource();
      rumble.buffer = this._noiseBuffer();
      rumble.loop = true;
      const lp = ctx.createBiquadFilter();
      lp.type = "lowpass";
      lp.frequency.setValueAtTime(180, ctx.currentTime);
      const hp = ctx.createBiquadFilter();
      hp.type = "highpass";
      hp.frequency.setValueAtTime(32, ctx.currentTime);   // trim subsonic
      const rg = ctx.createGain();
      rg.gain.setValueAtTime(0.055, ctx.currentTime);
      rumble.connect(lp); lp.connect(hp); hp.connect(rg); rg.connect(master);
      rumble.start();

      // 2. mechanical hum, with a slow swell so it never sits perfectly still
      const hum = ctx.createOscillator();
      hum.type = "sine";
      hum.frequency.setValueAtTime(55, ctx.currentTime);
      const hum2 = ctx.createOscillator();
      hum2.type = "triangle";
      hum2.frequency.setValueAtTime(110, ctx.currentTime);
      const hg = ctx.createGain();
      hg.gain.setValueAtTime(0.01, ctx.currentTime);
      const lfo = ctx.createOscillator();
      lfo.frequency.setValueAtTime(0.07, ctx.currentTime);
      const lfoGain = ctx.createGain();
      lfoGain.gain.setValueAtTime(0.005, ctx.currentTime);
      lfo.connect(lfoGain); lfoGain.connect(hg.gain);
      hum.connect(hg); hum2.connect(hg); hg.connect(master);
      hum.start(); hum2.start(); lfo.start();

      this._ambientNodes = [rumble, hum, hum2, lfo];

      // 3. rail joints
      this._nextTick = ctx.currentTime + 0.4;
      this._pumpTicks();
      this._tickTimer = setInterval(() => this._pumpTicks(), 200);
    }

    stopAmbient() {
      if (this._tickTimer) { clearInterval(this._tickTimer); this._tickTimer = null; }
      if (!this._ambientGain) return;
      const gain = this._ambientGain;
      const nodes = this._ambientNodes || [];
      this._ambientGain = null;
      this._ambientNodes = null;
      try {
        const t = this.ctx.currentTime;
        gain.gain.cancelScheduledValues(t);
        gain.gain.setValueAtTime(Math.max(gain.gain.value, 0.0001), t);
        gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.4);   // fade out
        nodes.forEach((n) => { try { n.stop(t + 0.45); } catch (e) {} });
        setTimeout(() => { try { gain.disconnect(); } catch (e) {} }, 700);
      } catch (err) {
        nodes.forEach((n) => { try { n.stop(); } catch (e) {} });
        try { gain.disconnect(); } catch (e) {}
      }
    }

    /* one soft bell-ish voice: sine + triangle blend with a quick decay */
    _tone(freq, startOffset, duration, peak, type) {
      const ctx = this.ctx;
      const t0 = ctx.currentTime + startOffset;
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.0001, t0);
      gain.gain.exponentialRampToValueAtTime(peak, t0 + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
      gain.connect(ctx.destination);

      const osc = ctx.createOscillator();
      osc.type = type || "sine";
      osc.frequency.setValueAtTime(freq, t0);
      osc.connect(gain);
      osc.start(t0);
      osc.stop(t0 + duration + 0.02);

      const shimmer = ctx.createOscillator();
      shimmer.type = "triangle";
      shimmer.frequency.setValueAtTime(freq * 2, t0);
      const sg = ctx.createGain();
      sg.gain.setValueAtTime(0.0001, t0);
      sg.gain.exponentialRampToValueAtTime(peak * 0.22, t0 + 0.012);
      sg.gain.exponentialRampToValueAtTime(0.0001, t0 + duration * 0.7);
      shimmer.connect(sg);
      sg.connect(ctx.destination);
      shimmer.start(t0);
      shimmer.stop(t0 + duration + 0.02);
    }

    _play(notes) {
      if (!this.enabled || !this.ctx) return;
      try {
        notes.forEach((n) => this._tone(n[0], n[1], n[2], n[3], n[4]));
      } catch (err) { /* audio is never load-bearing */ }
    }

    /* A — departure cue: medium, higher, resolved slightly lower. ~700ms. */
    playDeparture() {
      this._play([
        [659.25, 0.00, 0.26, 0.16],
        [880.00, 0.18, 0.26, 0.15],
        [783.99, 0.38, 0.34, 0.14]
      ]);
    }

    /* B — correct: short upward two-note "signal clear". ~200ms. */
    playCorrect() {
      this._play([
        [783.99, 0.00, 0.10, 0.14],
        [1046.50, 0.07, 0.16, 0.13]
      ]);
    }

    /* C — incorrect: muted low two-pulse. Friendly, not a buzzer. */
    playWrong() {
      this._play([
        [233.08, 0.00, 0.12, 0.10, "triangle"],
        [196.00, 0.11, 0.18, 0.09, "triangle"]
      ]);
    }

    /* D — next question: two tiny dispatch beeps. */
    playAdvance() {
      this._play([
        [1174.66, 0.00, 0.05, 0.055],
        [1174.66, 0.09, 0.06, 0.045]
      ]);
    }

    /* E — final score: richer 5-note cue from the same palette. */
    playResult() {
      this._play([
        [659.25, 0.00, 0.24, 0.14],
        [783.99, 0.15, 0.24, 0.13],
        [987.77, 0.30, 0.26, 0.13],
        [1174.66, 0.46, 0.30, 0.12],
        [880.00, 0.66, 0.52, 0.13]
      ]);
    }
  }

  const audio = new AudioManager();

  /* ==================================================================
   * Small utilities
   * ================================================================== */

  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

  function lineOf(id) {
    return LINES[id] || { name: id, shortName: id, operator: "", color: "#8E8E93", symbol: null };
  }

  /* ==================================================================
   * Question selection
   * ================================================================== */

  /* A run is 10 questions on the difficulty curve, but difficulty alone
   * produces lopsided runs — the hard band is color-heavy, and the same line
   * can surface twice. Each slot therefore prefers a question that is fresh
   * since the last run and introduces a line this run hasn't used, and color
   * questions are capped so the game never becomes a swatch quiz. Every
   * constraint is a preference: a slot is always filled. */
  function buildRun() {
    const COLOR_TYPES = { "color-to-line": 1, "line-to-color": 1 };
    const avoid = new Set(state.lastRunIds);

    const pools = { 1: [], 2: [], 3: [] };
    QUESTIONS.forEach((q) => { if (pools[q.difficulty]) pools[q.difficulty].push(q); });
    [1, 2, 3].forEach((d) => { pools[d] = shuffle(pools[d]); });
    const anyPool = shuffle(QUESTIONS);

    const chosen = [];
    const used = new Set();
    const usedLines = new Set();
    const usedShapes = new Set();
    let colorCount = 0;

    // Several questions share a prompt and an option set, differing only in
    // the stimulus color (Yamanote / Saikyo / Toei Shinjuku, for instance).
    // Two in one run look like the game repeated itself.
    const shapeOf = (q) => q.prompt + "|" + q.options.slice().sort().join(",");

    // tier 0: fresh + a new line + an unseen question shape + under the cap
    // tier 1: drop the "fresh since last run" preference
    // tier 2: drop the "new line" and "unseen shape" preferences too
    // tier 3: anything unused, cap included
    const fits = (q, tier) => {
      if (used.has(q.id)) return false;
      if (tier <= 2 && COLOR_TYPES[q.type] && colorCount >= CONFIG.maxColorQuestions) return false;
      if (tier <= 1 && q.lineId && usedLines.has(q.lineId)) return false;
      if (tier <= 1 && usedShapes.has(shapeOf(q))) return false;
      if (tier <= 0 && avoid.has(q.id)) return false;
      return true;
    };

    CONFIG.curve.forEach((d) => {
      let q = null;
      for (let tier = 0; tier <= 3 && !q; tier++) {
        q = pools[d].find((c) => fits(c, tier)) || anyPool.find((c) => fits(c, tier)) || null;
      }
      if (!q) return;
      used.add(q.id);
      usedShapes.add(shapeOf(q));
      if (q.lineId) usedLines.add(q.lineId);
      if (COLOR_TYPES[q.type]) colorCount++;
      chosen.push(q);
    });

    state.lastRunIds = chosen.map((q) => q.id);

    // Shuffle each question's options so the answer position is unpredictable.
    return chosen.map((q) => Object.assign({}, q, { options: shuffle(q.options) }));
  }

  /* ==================================================================
   * Screens
   * ================================================================== */

  function showScreen(name) {
    state.screen = name;
    Object.keys(screens).forEach((k) => { screens[k].hidden = (k !== name); });
    const inGame = name === "game";
    dom.progress.hidden = !inGame;
    dom.qcount.hidden = !inGame;
    window.scrollTo(0, 0);
  }

  /* ---------------- landing ---------------- */

  function renderRailArt() {
    dom.railArt.textContent = "";
    const widths = [100, 78, 92, 64, 84, 55, 72, 46];
    shuffle(CONFIG.heroLines).slice(0, 6).forEach((id, i) => {
      const stroke = document.createElement("div");
      stroke.className = "rail-stroke";
      stroke.style.background = lineOf(id).color;   // registry color, untouched
      stroke.style.width = widths[i % widths.length] + "%";
      stroke.style.animationDelay = (i * 70) + "ms";
      dom.railArt.appendChild(stroke);
    });
  }

  function renderStayChips() {
    dom.stayGrid.textContent = "";
    CONFIG.stayAreas.forEach((area) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "stay-chip";
      b.textContent = area.label;
      b.setAttribute("aria-pressed", String(state.stayArea === area.id));
      b.addEventListener("click", () => {
        state.stayArea = (state.stayArea === area.id) ? null : area.id;
        renderStayChips();
      });
      dom.stayGrid.appendChild(b);
    });
  }

  function renderChallengeBanner() {
    if (state.challengeScore === null) {
      dom.challengeBanner.hidden = true;
      return;
    }
    dom.challengeBanner.hidden = false;
    dom.challengeHeadline.textContent = "Score to beat: " + state.challengeScore + "/10";
    const rank = state.challengeRank;
    dom.challengeSub.textContent = rank
      ? "Your friend ranked " + rank.label + ". Can you beat " + state.challengeScore + "?"
      : "Your friend remembers Tokyo pretty well. Can you beat " + state.challengeScore + "?";
  }

  /* ---------------- game ---------------- */

  function renderProgress() {
    dom.progress.textContent = "";
    for (let i = 0; i < state.questions.length; i++) {
      const d = document.createElement("span");
      d.className = "progress-dot";
      const a = state.answers[i];
      if (a) d.classList.add(a.correct ? "is-hit" : "is-miss");
      else if (i === state.currentIndex) d.classList.add("is-current");
      dom.progress.appendChild(d);
    }
  }

  function renderStimulus(q) {
    dom.stimulus.textContent = "";
    if (q.type === "color-to-line") {
      const strip = document.createElement("div");
      strip.className = "swatch-hero";
      strip.style.background = lineOf(q.lineId).color;   // registry color, untouched
      strip.setAttribute("role", "img");
      strip.setAttribute("aria-label", "A single railway line color. Choose the line it belongs to.");
      dom.stimulus.appendChild(strip);
      dom.stimulus.hidden = false;
      return;
    }
    if (q.type === "symbol-to-line") {
      const chip = document.createElement("div");
      chip.className = "symbol-hero";
      // Deliberately neutral: coloring the chip would reveal the answer.
      chip.textContent = lineOf(q.lineId).symbol || "?";
      chip.setAttribute("role", "img");
      chip.setAttribute("aria-label",
        "Line symbol " + (lineOf(q.lineId).symbol || "unknown") + ".");
      dom.stimulus.appendChild(chip);
      dom.stimulus.hidden = false;
      return;
    }
    dom.stimulus.hidden = true;
  }

  /* `hideColor` is set for color-to-line questions. Showing each option's
   * route color there turns "which line uses this color?" into matching a
   * swatch against four bullets — no memory required. The bullet stays a
   * neutral ring until the answer is revealed, and is then filled in so the
   * player still sees which color went with which line. */
  function buildLineOption(id, index, hideColor) {
    const line = lineOf(id);
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "option";

    const bullet = document.createElement("span");
    bullet.className = "option-bullet";
    if (hideColor) {
      bullet.classList.add("is-blank");
      btn._pendingColor = line.color;                 // filled in on reveal
    } else {
      bullet.style.background = line.color;           // registry color, untouched
    }
    btn.appendChild(bullet);

    const body = document.createElement("span");
    body.className = "option-body";
    const name = document.createElement("span");
    name.className = "option-name";
    name.textContent = line.name;
    const op = document.createElement("span");
    op.className = "option-operator";
    op.textContent = line.operator;
    body.appendChild(name);
    body.appendChild(op);
    btn.appendChild(body);

    // Name is visible, so the accessible name matches what a sighted player sees.
    btn.setAttribute("aria-label", line.name + ", " + line.operator);
    return btn;
  }

  function buildSwatchOption(id, index) {
    const line = lineOf(id);
    const letter = String.fromCharCode(65 + index);
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "option option-swatch";

    const fill = document.createElement("span");
    fill.className = "swatch-fill";
    fill.style.background = line.color;               // registry color, untouched
    btn.appendChild(fill);

    const foot = document.createElement("span");
    foot.className = "swatch-foot";
    foot.textContent = "Option " + letter;
    btn.appendChild(foot);

    // Never leak the answer through assistive text before selection.
    btn.setAttribute("aria-label", "Option " + letter + ", a railway line color");
    btn._revealName = line.name;
    btn._readable = getReadableTextColor(line.color);
    return btn;
  }

  function buildTextOption(text) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "option";
    const body = document.createElement("span");
    body.className = "option-body";
    const name = document.createElement("span");
    name.className = "option-name";
    name.textContent = text;
    body.appendChild(name);
    btn.appendChild(body);
    return btn;
  }

  function renderQuestion() {
    const q = state.questions[state.currentIndex];
    state.locked = false;
    state.questionStartedAt = performance.now();

    dom.qIndex.textContent = "Question " + (state.currentIndex + 1);
    dom.qType.textContent = TYPE_LABELS[q.type] || "";
    dom.qcount.textContent = (state.currentIndex + 1) + " / " + state.questions.length;
    dom.qprompt.textContent = q.prompt;
    dom.feedback.textContent = "";
    dom.feedback.className = "feedback";
    dom.nextBtn.hidden = true;

    renderStimulus(q);
    renderProgress();

    dom.options.textContent = "";
    dom.options.classList.toggle("is-swatches", q.type === "line-to-color");

    q.options.forEach((opt, i) => {
      let btn;
      if (q.type === "odd-one-out") btn = buildTextOption(opt);
      else if (q.type === "line-to-color") btn = buildSwatchOption(opt, i);
      else btn = buildLineOption(opt, i, q.type === "color-to-line");

      btn.dataset.value = opt;
      btn.addEventListener("click", () => selectAnswer(opt, btn));
      dom.options.appendChild(btn);
    });

    // Move focus to the prompt so screen readers announce the new question.
    dom.qprompt.setAttribute("tabindex", "-1");
    dom.qprompt.focus({ preventScroll: true });
  }

  function selectAnswer(value, btn) {
    if (state.locked) return;
    state.locked = true;

    const q = state.questions[state.currentIndex];
    const correct = value === q.answer;
    const responseMs = Math.round(performance.now() - state.questionStartedAt);

    state.answers[state.currentIndex] = {
      questionId: q.id,
      lineId: q.lineId,
      type: q.type,
      correct: correct,
      selectedId: value,
      responseMs: responseMs
    };

    if (correct) {
      state.score++;
      state.currentStreak++;
      state.longestStreak = Math.max(state.longestStreak, state.currentStreak);
      audio.playCorrect();
    } else {
      state.currentStreak = 0;
      audio.playWrong();
    }

    revealOptions(q, value);
    renderProgress();

    dom.feedback.textContent = correct ? pick(CORRECT_COPY) : pick(WRONG_COPY) + " — " + answerLabel(q);
    dom.feedback.className = "feedback" + (correct ? " is-correct" : "");

    const last = state.currentIndex === state.questions.length - 1;
    dom.nextBtn.textContent = last ? "See your result" : "Next";
    dom.nextBtn.hidden = false;
    dom.nextBtn.focus({ preventScroll: true });
  }

  function answerLabel(q) {
    return q.type === "odd-one-out" ? q.answer : lineOf(q.answer).name;
  }

  function revealOptions(q, selected) {
    Array.prototype.forEach.call(dom.options.children, (btn) => {
      const v = btn.dataset.value;
      btn.disabled = true;

      if (btn._pendingColor) {
        const bullet = btn.querySelector(".option-bullet");
        bullet.style.background = btn._pendingColor;  // registry color, untouched
        bullet.classList.remove("is-blank");
      }

      if (btn.classList.contains("option-swatch")) {
        btn.classList.add("is-revealed");
        btn.querySelector(".swatch-foot").textContent = btn._revealName;
        btn.setAttribute("aria-label", btn._revealName);
      }

      if (v === q.answer) {
        btn.classList.add("is-correct");
        addMark(btn, "✓", "Correct answer");
      } else if (v === selected) {
        btn.classList.add("is-wrong");
        addMark(btn, "✕", "Your answer");
      } else {
        btn.classList.add("is-dim");
      }
    });
  }

  function addMark(btn, glyph, label) {
    const mark = document.createElement("span");
    mark.className = "option-mark";
    mark.textContent = glyph;
    mark.setAttribute("aria-hidden", "true");
    btn.appendChild(mark);
    btn.setAttribute("aria-label", (btn.getAttribute("aria-label") || "") + ". " + label);
  }

  function nextQuestion() {
    if (state.currentIndex >= state.questions.length - 1) {
      finishRun();
      return;
    }
    state.currentIndex++;
    audio.playAdvance();
    renderQuestion();
  }

  /* ==================================================================
   * Result
   * ================================================================== */

  function rankFor(score) {
    return RANKS.find((r) => score >= r.min && score <= r.max) || RANKS[0];
  }

  function rankBySlug(slug) {
    return RANKS.find((r) => r.slug === slug) || null;
  }

  function finishRun() {
    showScreen("result");
    const rank = rankFor(state.score);

    dom.resultScore.textContent = String(state.score);
    dom.resultRank.textContent = rank.label;
    dom.resultFlavor.textContent = flavorFor(rank);

    renderMinimap();
    renderStats();
    renderVersus();
    renderReview();

    dom.sharePanel.hidden = true;
    dom.shareStatus.textContent = "";
    audio.playResult();
  }

  function flavorFor(rank) {
    const area = CONFIG.stayAreas.find((a) => a.id === state.stayArea);
    if (area && area.id !== "other" && state.score >= 7) {
      return rank.flavor + " " + area.label + " clearly rubbed off on you.";
    }
    if (area && area.id !== "other" && state.score <= 4) {
      return rank.flavor + " And you stayed right by " + area.label + ".";
    }
    return rank.flavor;
  }

  function renderStats() {
    const times = state.answers.map((a) => a.responseMs).filter((n) => n > 0);
    const median = times.length
      ? times.slice().sort((a, b) => a - b)[Math.floor(times.length / 2)]
      : 0;
    const operators = new Set();
    state.answers.forEach((a) => {
      if (a.correct && a.lineId && LINES[a.lineId]) operators.add(LINES[a.lineId].operator);
    });

    const stats = [
      ["Longest streak", String(state.longestStreak)],
      ["Median answer", (median / 1000).toFixed(1) + "s"],
      ["Operators read", String(operators.size)]
    ];

    dom.resultStats.textContent = "";
    stats.forEach(([k, v]) => {
      const wrap = document.createElement("div");
      const dt = document.createElement("dt");
      dt.textContent = k;
      const dd = document.createElement("dd");
      dd.textContent = v;
      wrap.appendChild(dt);
      wrap.appendChild(dd);
      dom.resultStats.appendChild(wrap);
    });
  }

  /* ------------------------------------------------------------------
   * Mini railway diagram, generated from this run's 10 answers.
   * Schematic only — no real Tokyo geometry, no official map copied.
   * Correct answer: the trunk advances one station in that question's
   * line color. Wrong answer: a short neutral-gray stub ending in an open
   * ring — a station you rode past.
   * ------------------------------------------------------------------ */

  const SVG_NS = "http://www.w3.org/2000/svg";

  /* Layout: two answers per row, five rows, boustrophedon.
   *
   * The obvious serpentine puts some answers on vertical segments, and a
   * vertical segment has nowhere to put a name — it lands in the same band as
   * the next row's label and the two read as a stacked pair. So instead every
   * answer owns a horizontal run of its own, and the second answer in a row
   * also carries the drop down to the next row as part of its own stroke. The
   * route stays continuous and one color per answer, and every label sits
   * alone above its run. */
  const MAP = { colGap: 130, rowGap: 52, margin: 30, perRow: 2 };

  function rowXs(row) {
    const xs = [MAP.margin, MAP.margin + MAP.colGap, MAP.margin + 2 * MAP.colGap];
    return row % 2 === 0 ? xs : xs.slice().reverse();   // alternate direction
  }

  /* Geometry for answer `i`: a horizontal run, plus the drop to the next row
   * when it is the second answer in its row and something follows it. */
  function segment(i, total) {
    const row = Math.floor(i / MAP.perRow);
    const pos = i % MAP.perRow;
    const xs = rowXs(row);
    const y = MAP.margin + row * MAP.rowGap;
    const from = { x: xs[pos], y: y };
    const to = { x: xs[pos + 1], y: y };
    const drop = (pos === MAP.perRow - 1 && i < total - 1)
      ? { x: to.x, y: y + MAP.rowGap }
      : null;
    return { from: from, to: to, drop: drop, mid: { x: (from.x + to.x) / 2, y: y } };
  }

  function svgEl(name, attrs) {
    const n = document.createElementNS(SVG_NS, name);
    Object.keys(attrs).forEach((k) => n.setAttribute(k, attrs[k]));
    return n;
  }

  /* Name the line above its run, the way a route map letters a corridor.
   * Charcoal rather than the route color — several route colors (Hibiya's
   * gray, Chuo-Sobu's yellow) have poor contrast on the off-white card, and
   * the stroke already carries the color. */
  function segmentLabel(seg, text) {
    const t = svgEl("text", {
      class: "map-label", fill: "#1C1C1E",
      x: seg.mid.x, y: seg.from.y - 13, "text-anchor": "middle"
    });
    t.textContent = String(text).toUpperCase();
    return t;
  }

  function renderMinimap() {
    const total = state.answers.length;
    const rows = Math.ceil(total / MAP.perRow);
    const width = MAP.margin * 2 + 2 * MAP.colGap;
    const height = MAP.margin * 2 + (rows - 1) * MAP.rowGap;

    const svg = svgEl("svg", {
      viewBox: "0 0 " + width + " " + height,
      xmlns: SVG_NS,
      "aria-hidden": "true",
      focusable: "false"
    });

    // Faint infrastructure guide along the whole route, so the diagram still
    // reads as a line at any score and a missed stop leaves a visible gap.
    const guide = [];
    for (let i = 0; i < total; i++) {
      const s = segment(i, total);
      if (i === 0) guide.push("M" + s.from.x + " " + s.from.y);
      guide.push("L" + s.to.x + " " + s.to.y);
      if (s.drop) guide.push("L" + s.drop.x + " " + s.drop.y);
    }
    svg.appendChild(svgEl("path", {
      d: guide.join(" "), fill: "none", stroke: "#EDEDE8",
      "stroke-width": "3", "stroke-linecap": "round", "stroke-linejoin": "round"
    }));

    const reduce = prefersReducedMotion();
    const parts = [];
    const named = [];

    state.answers.forEach((a, i) => {
      const s = segment(i, total);
      if (a.correct) {
        const line = lineOf(a.lineId);
        const d = "M" + s.from.x + " " + s.from.y + "L" + s.to.x + " " + s.to.y +
                  (s.drop ? "L" + s.drop.x + " " + s.drop.y : "");
        parts.push(svgEl("path", {
          d: d, fill: "none", stroke: line.color,     // registry color, untouched
          "stroke-width": "8", "stroke-linecap": "round", "stroke-linejoin": "round"
        }));
        parts.push(svgEl("circle", {
          cx: s.to.x, cy: s.to.y, r: "6.5", fill: "#FFFFFF",
          stroke: line.color, "stroke-width": "3.5"
        }));
        parts.push(segmentLabel(s, line.shortName));
        named.push(line.shortName);
      } else {
        // Short gray stub and an open ring: the station you rode past. Left
        // unlabelled — the graphic gets shared, and naming a miss would both
        // spoil the question and put your worst moment on the postcard.
        const mx = s.from.x + (s.to.x - s.from.x) * 0.42;
        parts.push(svgEl("line", {
          x1: s.from.x, y1: s.from.y, x2: mx, y2: s.to.y,
          stroke: "#B0B0AE", "stroke-width": "4",
          "stroke-linecap": "round", "stroke-dasharray": "1 7"
        }));
        parts.push(svgEl("circle", {
          cx: mx, cy: s.to.y, r: "5", fill: "#FAF9F6",
          stroke: "#B0B0AE", "stroke-width": "2.5"
        }));
      }
    });

    parts.forEach((s, i) => {
      if (!reduce) {
        s.style.opacity = "0";
        s.style.animation = "panel-in 240ms " + Math.round(i * 32) + "ms cubic-bezier(.2,.7,.3,1) forwards";
      }
      svg.appendChild(s);
    });

    // origin node
    const origin = segment(0, total).from;
    svg.appendChild(svgEl("circle", { cx: origin.x, cy: origin.y, r: "5", fill: "#1C1C1E" }));

    dom.minimap.textContent = "";
    dom.minimap.appendChild(svg);
    dom.minimap.setAttribute(
      "aria-label",
      "Your run drawn as a schematic rail diagram: " + state.score +
      " stations reached, " + (total - state.score) + " missed." +
      (named.length ? " Lines you named correctly: " + named.join(", ") + "." : "")
    );
  }

  function renderVersus() {
    if (state.challengeScore === null) {
      dom.versus.hidden = true;
      return;
    }
    dom.versus.hidden = false;
    dom.versusLine.textContent =
      "YOU " + state.score + " — " + state.challengeScore + " FRIEND";
    dom.versusSub.textContent =
      state.score > state.challengeScore  ? "Send it back 😈" :
      state.score === state.challengeScore ? "Dead heat. Someone has to break the tie." :
      "They win this round. Rematch?";
  }

  function renderReview() {
    dom.reviewList.textContent = "";
    const missed = state.answers
      .map((a, i) => ({ a: a, q: state.questions[i] }))
      .filter((x) => !x.a.correct);

    if (!missed.length) {
      const li = document.createElement("li");
      li.className = "review-empty";
      li.textContent = "Nothing. You read every sign correctly.";
      dom.reviewList.appendChild(li);
      return;
    }

    missed.forEach(({ q }) => {
      const li = document.createElement("li");
      const bullet = document.createElement("span");
      bullet.className = "option-bullet";
      bullet.style.background = lineOf(q.lineId).color;   // registry color, untouched
      li.appendChild(bullet);

      const body = document.createElement("span");
      const qs = document.createElement("span");
      qs.className = "review-q";
      qs.textContent = q.prompt;
      const as = document.createElement("span");
      as.className = "review-a";
      as.textContent = answerLabel(q);
      body.appendChild(qs);
      body.appendChild(as);
      li.appendChild(body);
      dom.reviewList.appendChild(li);
    });
  }

  /* ==================================================================
   * Challenge link + sharing
   * ================================================================== */

  function challengeUrl() {
    const rank = rankFor(state.score);
    const base = location.origin + location.pathname;
    return base + "?challenge=" + state.score + "&r=" + rank.slug;
  }

  function shareText() {
    const rank = rankFor(state.score);
    return "TOKYO LINES\n\n" + state.score + "/10 — " + rank.label + " 🚉\n\n" +
           "I survived Tokyo's train colors.\nCan you beat me?";
  }

  async function doChallenge() {
    const url = challengeUrl();
    const text = shareText();

    if (navigator.share) {
      try {
        await navigator.share({ title: "momonaku — Tokyo Lines", text: text, url: url });
        return;
      } catch (err) {
        if (err && err.name === "AbortError") return;   // user dismissed the sheet
      }
    }

    // Fallback: always keep the text and the link visible and selectable.
    dom.sharePanel.hidden = false;
    dom.shareText.textContent = text;                   // textContent, never innerHTML
    dom.shareUrl.value = url;
    dom.shareStatus.textContent = "";
    dom.sharePanel.scrollIntoView({
      behavior: prefersReducedMotion() ? "auto" : "smooth",
      block: "nearest"
    });
    dom.shareUrl.focus();
    dom.shareUrl.select();
  }

  async function copyLink() {
    const url = dom.shareUrl.value;
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(url);
      } else {
        dom.shareUrl.select();
        document.execCommand("copy");
      }
      dom.shareStatus.textContent = "Link copied.";
    } catch (err) {
      dom.shareStatus.textContent = "Couldn't copy automatically — select the link above.";
    }
  }

  /* Parse and validate every query parameter. Values are only ever written
   * to the DOM with textContent, never innerHTML. */
  function readChallengeParams() {
    let params;
    try { params = new URLSearchParams(location.search); }
    catch (err) { return; }

    const raw = params.get("challenge");
    if (raw === null) return;
    if (!/^\d{1,2}$/.test(raw)) return;

    const n = Math.min(CONFIG.questionsPerRun, Math.max(0, parseInt(raw, 10)));
    state.challengeScore = n;

    const slug = params.get("r");
    state.challengeRank = (slug && /^[a-z0-9-]{1,32}$/.test(slug)) ? rankBySlug(slug) : null;
  }

  /* ==================================================================
   * Flow
   * ================================================================== */

  async function startRun() {
    // First real user gesture — safe to bring the AudioContext up if wanted.
    if (state.soundEnabled) {
      await audio.enable();
      audio.playDeparture();
      syncAmbient();   // a restored preference can only start on a gesture
    }
    state.questions = buildRun();
    state.currentIndex = 0;
    state.answers = [];
    state.score = 0;
    state.currentStreak = 0;
    state.longestStreak = 0;
    state.startedAt = Date.now();
    showScreen("game");
    renderQuestion();
  }

  function replay() {
    // Keeps sound preference and stay area; drops the challenge context so the
    // player isn't chasing the same friend's score forever.
    state.challengeScore = null;
    state.challengeRank = null;
    dom.versus.hidden = true;
    startRun();
  }

  async function toggleSound() {
    state.soundEnabled = !state.soundEnabled;
    if (state.soundEnabled) {
      const ok = await audio.enable();
      if (!ok) state.soundEnabled = false;
      else audio.playAdvance();
    } else {
      audio.disable();                            // also stops ambience
    }
    try { localStorage.setItem("momonaku.sound", state.soundEnabled ? "1" : "0"); }
    catch (err) { /* private mode — in-memory preference is fine */ }
    renderSoundToggle();
    syncAmbient();
  }

  function renderSoundToggle() {
    dom.soundToggle.setAttribute("aria-pressed", String(state.soundEnabled));
    dom.soundToggle.setAttribute("aria-label",
      state.soundEnabled ? "Sound on. Turn sound off." : "Sound off. Turn sound on.");
  }

  /* The background train bed rides on the single sound preference, and only
   * while the tab is actually in front. Anything else tears it down. */
  function syncAmbient() {
    if (state.soundEnabled && !document.hidden) audio.startAmbient();
    else audio.stopAmbient();
  }

  /* ==================================================================
   * Boot
   * ================================================================== */

  function init() {
    try {
      state.soundEnabled = localStorage.getItem("momonaku.sound") === "1";
    } catch (err) { /* ignore */ }

    readChallengeParams();
    renderSoundToggle();
    renderRailArt();
    renderStayChips();
    renderChallengeBanner();
    showScreen("landing");

    dom.startBtn.addEventListener("click", startRun);
    dom.nextBtn.addEventListener("click", nextQuestion);
    dom.replayBtn.addEventListener("click", replay);
    dom.challengeBtn.addEventListener("click", doChallenge);
    dom.copyBtn.addEventListener("click", copyLink);
    dom.soundToggle.addEventListener("click", toggleSound);

    // Enter / Space on the next button is native; add a global Enter shortcut
    // once a question is answered so keyboard players can rattle through.
    document.addEventListener("keydown", (e) => {
      if (e.key !== "Enter" || state.screen !== "game") return;
      if (dom.nextBtn.hidden || document.activeElement === dom.nextBtn) return;
      if (document.activeElement && document.activeElement.tagName === "BUTTON") return;
      e.preventDefault();
      nextQuestion();
    });

    // Never leave audio running behind a hidden tab.
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) {
        audio.stopAmbient();
        if (audio.ctx && audio.ctx.state === "running") audio.ctx.suspend().catch(() => {});
      } else if (state.soundEnabled && audio.ctx) {
        audio.ctx.resume().then(syncAmbient).catch(() => {});
      }
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
