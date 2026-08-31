#!/usr/bin/env node
/* momonaku — data integrity checks. Run: node tools/validate.js
 *
 * The game never infers railway topology at runtime, so these checks are the
 * safety net for the hand-authored data in lines.js and questions.js. */

const { LINES, STATIONS } = require("../lines.js");
const { QUESTIONS } = require("../questions.js");

const problems = [];
const fail = (msg) => problems.push(msg);

/* --- perceptual color distance (CIE Lab / CIE76) ---------------------------
 * Used to police the swatch questions. Two options that differ by a hair are
 * a shade-discrimination eye test, not a memory question — and on a phone in
 * daylight they are often indistinguishable. */
function toLab(hex) {
  const n = parseInt(hex.slice(1), 16);
  const f = (c) => (c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4));
  const r = f(((n >> 16) & 255) / 255);
  const g = f(((n >> 8) & 255) / 255);
  const b = f((n & 255) / 255);
  const t = (c) => (c > 0.008856 ? Math.cbrt(c) : 7.787 * c + 16 / 116);
  const X = t((0.4124 * r + 0.3576 * g + 0.1805 * b) / 0.95047);
  const Y = t(0.2126 * r + 0.7152 * g + 0.0722 * b);
  const Z = t((0.0193 * r + 0.1192 * g + 0.9505 * b) / 1.08883);
  return [116 * Y - 16, 500 * (X - Y), 200 * (Y - Z)];
}

function deltaE(hexA, hexB) {
  const A = toLab(hexA), B = toLab(hexB);
  return Math.hypot(A[0] - B[0], A[1] - B[1], A[2] - B[2]);
}

// Answering a swatch question means telling four blocks of color apart, so
// they have to be genuinely far apart. Human just-noticeable difference is
// around 2.3; anything under ~30 is guesswork on a small screen.
const MIN_SWATCH_DELTA_E = 45;

/* ---- registry ---- */
const HEX = /^#[0-9A-F]{6}$/;
const CONFIDENCE = new Set(["high", "medium", "verify"]);

for (const [id, l] of Object.entries(LINES)) {
  if (!HEX.test(l.color)) fail(`LINES.${id}: color "${l.color}" is not an uppercase 6-digit hex`);
  if (!CONFIDENCE.has(l.confidence)) fail(`LINES.${id}: bad confidence "${l.confidence}"`);
  for (const k of ["operator", "name", "shortName"]) {
    if (!l[k]) fail(`LINES.${id}: missing ${k}`);
  }
  if (/Shin-Keisei/.test(l.name)) fail(`LINES.${id}: Shin-Keisei must not be a primary current name`);
}

for (const [id, s] of Object.entries(STATIONS)) {
  if (id !== s.id) fail(`STATIONS.${id}: id field disagrees ("${s.id}")`);
  if (!s.lines.length) fail(`STATIONS.${id}: no lines`);
  if (new Set(s.lines).size !== s.lines.length) fail(`STATIONS.${id}: duplicate line`);
  for (const lid of s.lines) if (!LINES[lid]) fail(`STATIONS.${id}: unknown line "${lid}"`);
}

/* ---- questions ---- */
const TYPES = new Set(["color-to-line", "line-to-color", "station-to-line",
                       "hub", "pair", "odd-one-out", "symbol-to-line"]);
const seen = new Set();
const byType = {};
const byDifficulty = {};

for (const q of QUESTIONS) {
  const at = `questions[${q.id}]`;
  if (seen.has(q.id)) fail(`${at}: duplicate id`);
  seen.add(q.id);

  if (!TYPES.has(q.type)) fail(`${at}: unknown type "${q.type}"`);
  if (![1, 2, 3].includes(q.difficulty)) fail(`${at}: difficulty must be 1, 2 or 3`);
  if (!q.prompt) fail(`${at}: missing prompt`);
  byType[q.type] = (byType[q.type] || 0) + 1;
  byDifficulty[q.difficulty] = (byDifficulty[q.difficulty] || 0) + 1;

  if (!Array.isArray(q.options) || q.options.length < 3) fail(`${at}: needs 3+ options`);
  if (new Set(q.options).size !== q.options.length) fail(`${at}: duplicate option`);
  if (!q.options.includes(q.answer)) fail(`${at}: answer is not among the options`);

  if (q.lineId && !LINES[q.lineId]) fail(`${at}: unknown lineId "${q.lineId}"`);
  if (q.stationId && !STATIONS[q.stationId]) fail(`${at}: unknown stationId "${q.stationId}"`);

  if (q.type !== "odd-one-out") {
    for (const o of q.options) if (!LINES[o]) fail(`${at}: unknown option line "${o}"`);
    // Two options sharing a hex would make a color question unanswerable and
    // reads as a bug in every other type.
    const colors = q.options.filter((o) => LINES[o]).map((o) => LINES[o].color);
    if (new Set(colors).size !== colors.length) fail(`${at}: two options share a route color`);
  }

  if (q.type === "color-to-line" || q.type === "line-to-color") {
    if (q.lineId !== q.answer) fail(`${at}: color question's lineId must be the answer`);
  }

  // Swatch answers must be tellable apart at a glance.
  if (q.type === "line-to-color") {
    for (let i = 0; i < q.options.length; i++) {
      for (let j = i + 1; j < q.options.length; j++) {
        const a = LINES[q.options[i]], b = LINES[q.options[j]];
        if (!a || !b) continue;
        const d = deltaE(a.color, b.color);
        if (d < MIN_SWATCH_DELTA_E) {
          fail(`${at}: ${a.shortName} and ${b.shortName} differ by only ` +
               `deltaE ${d.toFixed(1)} (minimum ${MIN_SWATCH_DELTA_E}) — ` +
               `an eye test, not a memory question`);
        }
      }
    }
  }

  if (q.type === "symbol-to-line" && !LINES[q.lineId].symbol) {
    fail(`${at}: line "${q.lineId}" has no published symbol`);
  }

  // The hard one: station facts. Answer must serve the station; no distractor may.
  if ((q.type === "station-to-line" || q.type === "hub") && q.stationId) {
    const st = STATIONS[q.stationId];
    if (!st.lines.includes(q.answer)) fail(`${at}: answer "${q.answer}" does not serve ${st.name}`);
    for (const o of q.options) {
      if (o !== q.answer && st.lines.includes(o)) {
        fail(`${at}: distractor "${o}" also serves ${st.name} — question has two right answers`);
      }
    }
  }
}

/* ---- run feasibility: the difficulty curve must always be fillable ---- */
const NEEDED = { 1: 3, 2: 4, 3: 3 };
for (const [d, n] of Object.entries(NEEDED)) {
  const have = byDifficulty[d] || 0;
  if (have < n * 2) fail(`difficulty ${d}: only ${have} questions — too few for varied replays`);
}
if (QUESTIONS.length < 60) fail(`question bank has ${QUESTIONS.length} questions, minimum is 60`);

/* ---- report ---- */
console.log(`lines:      ${Object.keys(LINES).length}`);
console.log(`stations:   ${Object.keys(STATIONS).length}`);
console.log(`questions:  ${QUESTIONS.length}`);
console.log("by type:   ", byType);
console.log("difficulty:", byDifficulty);

const conf = {};
for (const l of Object.values(LINES)) conf[l.confidence] = (conf[l.confidence] || 0) + 1;
console.log("confidence:", conf);

if (problems.length) {
  console.error(`\n${problems.length} problem(s):`);
  problems.forEach((p) => console.error("  - " + p));
  process.exit(1);
}
console.log("\nAll checks passed.");
