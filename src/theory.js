export const modes = [
  "Ionian",
  "Dorian",
  "Phrygian",
  "Lydian",
  "Mixolydian",
  "Aeolian",
  "Locrian",
];
export const roman = ["Ⅰ", "ⅱ", "ⅲ", "Ⅳ", "Ⅴ", "ⅵ", "ⅶ°"];
export const intervals = [
  "♭2",
  "2",
  "♭3",
  "3",
  "4",
  "♯4",
  "♭5",
  "5",
  "♭6",
  "6",
  "♭7",
  "7",
];
export const names = [
  "小二度",
  "大二度",
  "小三度",
  "大三度",
  "纯四度",
  "增四度",
  "减五度",
  "纯五度",
  "小六度",
  "大六度",
  "小七度",
  "大七度",
];
const letters = "CDEFGAB";
const major = [0, 2, 4, 5, 7, 9, 11];
const mod = (n) => (n + 120) % 12;
export const keys = [
  "C",
  "G",
  "D",
  "A",
  "E",
  "B",
  "G♭",
  "D♭",
  "A♭",
  "E♭",
  "B♭",
  "F",
];

export function majorScale(key) {
  const start = letters.indexOf(keys[key][0]);
  return major.map((step) => {
    const i = (start + major.indexOf(step)) % 7;
    const delta = mod(key * 7 + step - major[i]);
    return letters[i] + (delta === 11 ? "♭" : delta === 1 ? "♯" : "");
  });
}

export function question(key, mode, degree) {
  const parent = majorScale(key);
  const scale = parent.slice(mode).concat(parent.slice(0, mode));
  const offsets = scale.map((_, i) => mod(major[(mode + i) % 7] - major[mode]));
  const distance = offsets[degree];
  const interval =
    distance === 6
      ? degree === 3
        ? "♯4"
        : "♭5"
      : intervals[distance > 6 ? distance : distance - 1];
  const base = offsets[4] === 6 ? "dim" : offsets[2] === 3 ? "min" : "maj";
  const prefix = base === "maj" ? "" : base;
  let suffix = base;
  if (degree === 6)
    suffix = base === "dim" ? "min7♭5" : mode === 4 ? "7" : base + "7";
  if (degree === 5) suffix = prefix + (distance === 9 ? "6" : "(add♭6)");
  if (degree === 1 || degree === 3) {
    const extra = { 1: "♭9", 2: "9", 5: "11", 6: "♯11" }[distance];
    suffix = prefix ? prefix + "(add" + extra + ")" : "add" + extra;
  }
  const tones = [...new Set([0, 2, 4, degree])].map((i) => scale[i]);
  const notes = (
    key >= 6 ? "C D♭ D E♭ E F G♭ G A♭ A B♭ B" : "C C♯ D D♯ E F F♯ G G♯ A A♯ B"
  ).split(" ");
  parent.forEach((note, i) => {
    notes[mod(key * 7 + major[i])] = note;
  });
  return {
    key,
    mode,
    degree,
    scale,
    interval,
    suffix,
    tones,
    notes,
    root: scale[0],
    high: scale[degree],
    pitch: mod(key * 7 + major[mode]),
    distance,
  };
}

export const suffixes = [
  ...new Set(
    modes.flatMap((_, m) =>
      Array.from({ length: 6 }, (_, i) => question(0, m, i + 1).suffix),
    ),
  ),
];

export function shuffle(items) {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}
