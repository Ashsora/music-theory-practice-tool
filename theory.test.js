import test from "node:test";
import assert from "node:assert/strict";
import { question, intervals, suffixes, shuffle } from "./src/theory.js";

const expected = [
  "2 3 4 5 6 7",
  "2 ♭3 4 5 6 ♭7",
  "♭2 ♭3 4 5 ♭6 ♭7",
  "2 3 ♯4 5 6 7",
  "2 3 4 5 6 ♭7",
  "2 ♭3 4 5 ♭6 ♭7",
  "♭2 ♭3 4 ♭5 ♭6 ♭7",
];
const pitch = (note) =>
  (({ C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 })[note[0]] +
    (note[1] === "♯" ? 1 : note[1] === "♭" ? -1 : 0) +
    12) %
  12;

test("C Ionian examples", () => {
  const a = question(0, 0, 5),
    g = question(0, 0, 4);
  assert.equal(a.root + a.suffix, "C6");
  assert.deepEqual(a.tones, ["C", "E", "G", "A"]);
  assert.equal(g.root + g.suffix, "Cmaj");
  assert.deepEqual(g.tones, ["C", "E", "G"]);
});
test("504 questions have playable notes and correct degree spellings", () => {
  for (let mode = 0; mode < 7; mode++) {
    const roots = new Set();
    for (let k = 0; k < 12; k++)
      for (let d = 1; d <= 6; d++) {
        const x = question(k, mode, d);
        roots.add(pitch(x.root));
        assert.equal(x.interval, expected[mode].split(" ")[d - 1]);
        assert.equal(x.pitch, pitch(x.root));
        assert.equal(x.distance, (pitch(x.high) - x.pitch + 12) % 12);
        assert.equal(new Set(x.notes.map(pitch)).size, 12);
        assert.equal(new Set(x.scale.map((n) => n[0])).size, 7);
        assert.ok(x.scale.every((n) => x.notes.includes(n)));
        assert.deepEqual(x.tones, [
          ...new Set([x.root, x.scale[2], x.scale[4], x.high]),
        ]);
        assert.ok(
          intervals.includes(x.interval) && suffixes.includes(x.suffix),
        );
        if (d === 6)
          assert.equal(
            x.suffix,
            ["maj7", "min7", "min7", "maj7", "7", "min7", "min7♭5"][mode],
          );
      }
    assert.equal(roots.size, 12);
  }
  assert.deepEqual(shuffle(intervals).sort(), [...intervals].sort());
});
